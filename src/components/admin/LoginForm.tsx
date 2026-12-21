"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError("Email hoặc mật khẩu không chính xác.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ đăng nhập. Kiểm tra lại biến môi trường Supabase.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#8A958C]">
          Email quản trị
        </span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@dautrail.vn"
          className="w-full rounded-xl border border-[#1F2A22] bg-[#0A0D0B] px-4 py-3 text-sm text-[#EDEFE8] outline-none focus:border-[#D4FF3A]/70 focus:ring-2 focus:ring-[#D4FF3A]/15"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#8A958C]">
          Mật khẩu
        </span>
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded-xl border border-[#1F2A22] bg-[#0A0D0B] px-4 py-3 text-sm text-[#EDEFE8] outline-none focus:border-[#D4FF3A]/70 focus:ring-2 focus:ring-[#D4FF3A]/15"
        />
      </label>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn-volt flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Lock className="h-4 w-4" />
        )}
        <span>{loading ? "Đang đăng nhập..." : "Đăng nhập Admin"}</span>
      </button>
    </form>
  );
}
