"use server";

import { createClient } from "@/lib/supabase/server";
import { isEmailAllowedAdmin, isSupabaseConfigured } from "@/lib/supabase/env";
import type {
  OrderStatus,
  ProductionOrder,
  ProductionSettings,
  Supplier,
} from "@/lib/production";

async function requireAdmin() {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase chưa được cấu hình." as string };
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !isEmailAllowedAdmin(user.email)) {
    return { error: "Không có quyền Quản trị viên." as string };
  }
  return { supabase, user };
}

async function notifyAdminTelegram(
  supabase: Awaited<ReturnType<typeof createClient>>,
  payload: {
    order_id: string;
    event: "status_change" | "requirements_updated" | "note_added";
    prev_status?: string;
    note?: string;
  }
) {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) return;
    await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/admin-notify-telegram`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );
  } catch {
    // Không chặn thao tác lưu DB nếu thông báo phụ gặp sự cố mạng
  }
}

export async function createOrderAction(input: {
  title: string;
  supplier_id: string;
  requirements: string;
  due_date: string | null;
}): Promise<{ ok: boolean; order?: ProductionOrder; error?: string }> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, error: auth.error };

  const title = input.title.trim();
  if (!title || !input.supplier_id) {
    return {
      ok: false,
      error: "Vui lòng nhập tên đơn và chọn nhà cung cấp.",
    };
  }

  const { data: order, error } = await auth.supabase
    .from("orders")
    .insert({
      title,
      supplier_id: input.supplier_id,
      requirements: input.requirements.trim(),
      requirements_version: 1,
      confirmed_version: 1,
      due_date: input.due_date || null,
      status: "new",
    })
    .select("*")
    .single();

  if (error || !order) {
    return {
      ok: false,
      error: error?.message || "Không tạo được đơn.",
    };
  }

  await auth.supabase.from("order_updates").insert({
    order_id: order.id,
    status: "new",
    note: "Tạo đơn sản xuất mới.",
    sender_role: "admin",
    sender_id: auth.user.id,
    sender_name: auth.user.email ?? "Admin",
  });

  return { ok: true, order: order as ProductionOrder };
}

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus,
  note?: string
): Promise<{ ok: boolean; order?: ProductionOrder; error?: string }> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, error: auth.error };

  const { data: current, error: getErr } = await auth.supabase
    .from("orders")
    .select("status, note_count")
    .eq("id", orderId)
    .single();
  if (getErr || !current) {
    return { ok: false, error: "Không tìm thấy đơn hàng." };
  }

  const cleanNote = (note ?? "").trim();
  const { data: order, error } = await auth.supabase
    .from("orders")
    .update({
      status,
      note_count: (current.note_count ?? 0) + (cleanNote ? 1 : 0),
    })
    .eq("id", orderId)
    .select("*")
    .single();

  if (error || !order) {
    return { ok: false, error: error?.message || "Không cập nhật được trạng thái." };
  }

  await auth.supabase.from("order_updates").insert({
    order_id: orderId,
    status,
    note: cleanNote,
    sender_role: "admin",
    sender_id: auth.user.id,
    sender_name: auth.user.email ?? "Admin",
  });

  await notifyAdminTelegram(auth.supabase, {
    order_id: orderId,
    event: "status_change",
    prev_status: current.status,
    note: cleanNote,
  });

  return { ok: true, order: order as ProductionOrder };
}

export async function updateOrderRequirementsAction(
  orderId: string,
  payload: {
    title: string;
    requirements: string;
    due_date: string | null;
    supplier_id: string;
    bumpVersion: boolean;
  }
): Promise<{ ok: boolean; order?: ProductionOrder; error?: string }> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, error: auth.error };

  const { data: current, error: getErr } = await auth.supabase
    .from("orders")
    .select("requirements_version, status, note_count")
    .eq("id", orderId)
    .single();
  if (getErr || !current) {
    return { ok: false, error: "Không tìm thấy đơn hàng." };
  }

  const nextVersion = payload.bumpVersion
    ? (current.requirements_version ?? 1) + 1
    : (current.requirements_version ?? 1);

  const { data: order, error } = await auth.supabase
    .from("orders")
    .update({
      title: payload.title.trim(),
      requirements: payload.requirements.trim(),
      due_date: payload.due_date || null,
      supplier_id: payload.supplier_id,
      requirements_version: nextVersion,
      note_count: (current.note_count ?? 0) + (payload.bumpVersion ? 1 : 0),
    })
    .eq("id", orderId)
    .select("*")
    .single();

  if (error || !order) {
    return { ok: false, error: error?.message || "Không lưu được yêu cầu." };
  }

  if (payload.bumpVersion) {
    await auth.supabase.from("order_updates").insert({
      order_id: orderId,
      status: current.status,
      note: `Admin đã cập nhật yêu cầu lên phiên bản v${nextVersion}. Chờ nhà cung cấp xác nhận.`,
      sender_role: "admin",
      sender_id: auth.user.id,
      sender_name: auth.user.email ?? "Admin",
    });

    await notifyAdminTelegram(auth.supabase, {
      order_id: orderId,
      event: "requirements_updated",
      note: payload.requirements.trim().slice(0, 300),
    });
  }

  return { ok: true, order: order as ProductionOrder };
}

export async function addOrderNoteAction(
  orderId: string,
  note: string
): Promise<{ ok: boolean; order?: ProductionOrder; error?: string }> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, error: auth.error };

  const clean = note.trim();
  if (!clean) return { ok: false, error: "Vui lòng nhập nội dung ghi chú." };

  const { data: current } = await auth.supabase
    .from("orders")
    .select("status, note_count")
    .eq("id", orderId)
    .single();
  if (!current) return { ok: false, error: "Không tìm thấy đơn hàng." };

  await auth.supabase.from("order_updates").insert({
    order_id: orderId,
    status: current.status,
    note: clean,
    sender_role: "admin",
    sender_id: auth.user.id,
    sender_name: auth.user.email ?? "Admin",
  });

  const { data: order, error } = await auth.supabase
    .from("orders")
    .update({ note_count: (current.note_count ?? 0) + 1 })
    .eq("id", orderId)
    .select("*")
    .single();

  if (error || !order) {
    return { ok: false, error: error?.message || "Lỗi cập nhật ghi chú." };
  }

  await notifyAdminTelegram(auth.supabase, {
    order_id: orderId,
    event: "note_added",
    note: clean,
  });

  return { ok: true, order: order as ProductionOrder };
}

export async function deleteOrderAction(
  orderId: string
): Promise<{ ok: boolean; error?: string }> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase
    .from("orders")
    .delete()
    .eq("id", orderId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function updateProductionSettingsAction(input: {
  require_photo: boolean;
  telegram_chat_id: string;
}): Promise<{ ok: boolean; settings?: ProductionSettings; error?: string }> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, error: auth.error };

  const { data, error } = await auth.supabase
    .from("production_settings")
    .upsert(
      {
        id: 1,
        require_photo: input.require_photo,
        telegram_chat_id: input.telegram_chat_id.trim(),
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message || "Không lưu được cài đặt." };
  }
  return { ok: true, settings: data as ProductionSettings };
}

export async function manageSupplierAction(
  payload:
    | {
        action: "create";
        name: string;
        contact: string;
        email: string;
        password: string;
      }
    | { action: "toggle_active"; supplier_id: string; is_active: boolean }
    | { action: "update"; supplier_id: string; name: string; contact: string }
    | { action: "reset_password"; supplier_id: string; password: string }
): Promise<{ ok: boolean; supplier?: Supplier; error?: string }> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, error: auth.error };

  const {
    data: { session },
  } = await auth.supabase.auth.getSession();
  if (!session?.access_token) {
    return { ok: false, error: "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại." };
  }

  const endpoint = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/admin-manage-supplier`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok) {
    return {
      ok: false,
      error: data?.error || `Lỗi xử lý nhà cung cấp (${res.status}).`,
    };
  }
  return { ok: true, supplier: data.supplier as Supplier | undefined };
}
