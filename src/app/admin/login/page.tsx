import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  if (!isSupabaseConfigured()) {
    redirect("/admin");
  }

  return (
    <div className="topo-bg flex min-h-screen items-center justify-center bg-[#0A0D0B] px-4 py-12 text-[#EDEFE8]">
      <div className="w-full max-w-md rounded-3xl border border-[#1F2A22] bg-[#121813]/95 p-7 backdrop-blur-xl sm:p-9">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[#8A958C] transition hover:text-[#D4FF3A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Về Landing Page</span>
        </Link>

        <h1 className="mt-5 font-display text-3xl uppercase tracking-wide">
          Đăng nhập quản trị
        </h1>
        <p className="mt-1.5 text-sm text-[#8A958C]">
          Chỉnh sửa sản phẩm, upload ảnh và nội dung DautrailVN.
        </p>

        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
