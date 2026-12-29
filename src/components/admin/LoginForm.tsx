"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { loginAction } from "@/app/admin/actions";

export function LoginForm({ adminBasePath }: { adminBasePath: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await loginAction(email, password);
      if (!res.ok) {
        setError(res.error || "Email hoặc mật khẩu không chính xác.");
        setLoading(false);
        return;
      }
      router.push(res.redirectTo || adminBasePath);
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ đăng nhập. Vui lòng thử lại.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#A5ACC4]">
          Email quản trị
        </span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@dautrail.vn"
          className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3.5 py-2.5 text-sm text-[#E6E8F0] placeholder-[#7D85A1] outline-none transition focus:border-[#E07A5F] focus:ring-1 focus:ring-[#E07A5F]"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#A5ACC4]">
          Mật khẩu
        </span>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3.5 py-2.5 pr-11 text-sm text-[#E6E8F0] placeholder-[#7D85A1] outline-none transition focus:border-[#E07A5F] focus:ring-1 focus:ring-[#E07A5F]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-sm text-[#A5ACC4] transition hover:text-[#E6E8F0]"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </label>

      {error && (
        <div className="rounded-md border border-[#FCA5A5]/40 bg-[#6D2E3B]/30 px-3.5 py-2.5 text-xs text-[#FCA5A5]">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn-volt mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold disabled:opacity-60"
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
