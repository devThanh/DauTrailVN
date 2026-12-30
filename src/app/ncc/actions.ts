"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;
const attempts = new Map<string, { count: number; resetAt: number }>();

function checkRate(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) return { ok: true, retryMinutes: 0 };
  if (entry.count >= MAX_LOGIN_ATTEMPTS) {
    return {
      ok: false,
      retryMinutes: Math.max(1, Math.ceil((entry.resetAt - now) / 60000)),
    };
  }
  return { ok: true, retryMinutes: 0 };
}

function failAttempt(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export async function supplierLoginAction(
  emailRaw: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Hệ thống chưa được cấu hình." };
  }

  const email = emailRaw.trim().toLowerCase();
  const hdrs = await headers();
  const ip =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip") ||
    "local";
  const key = `${ip}:${email}`;

  const rl = checkRate(key);
  if (!rl.ok) {
    return {
      ok: false,
      error: `Nhập sai quá nhiều lần. Vui lòng thử lại sau ${rl.retryMinutes} phút.`,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    failAttempt(key);
    return {
      ok: false,
      error:
        error?.message?.toLowerCase().includes("banned")
          ? "Tài khoản nhà cung cấp đang bị khoá. Vui lòng liên hệ Dấu Trail."
          : "Email hoặc mật khẩu không chính xác.",
    };
  }

  // Kiểm tra user là nhà cung cấp đang hoạt động (RLS chỉ trả về dòng khi is_active = true)
  const { data: supplier } = await supabase
    .from("suppliers")
    .select("id, is_active")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!supplier || !supplier.is_active) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error:
        "Tài khoản không thuộc danh sách nhà cung cấp hoặc đang bị khoá.",
    };
  }

  attempts.delete(key);
  return { ok: true };
}

export async function supplierSignOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/ncc/login");
}
