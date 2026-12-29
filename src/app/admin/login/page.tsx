import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminBasePath, isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đăng nhập Quản trị — Dấu Trail",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  const adminBasePath = getAdminBasePath();

  if (!isSupabaseConfigured()) {
    redirect(adminBasePath);
  }

  return (
    <div className="topo-bg flex min-h-screen items-center justify-center bg-[#0E121D] px-4 py-12 text-[#E6E8F0]">
      <div className="w-full max-w-md rounded-xl border border-[#2B334A] bg-[#181E2E] p-7 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A5ACC4] transition hover:text-[#E07A5F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Về Landing Page</span>
          </Link>
          <img
            src="/images/dautrail-logo.webp"
            alt="Logo Dấu Trail"
            className="h-8 w-8 rounded-sm border border-[#2B334A] object-cover"
          />
        </div>

        <h1 className="mt-6 text-center font-display text-3xl font-bold uppercase tracking-tight text-[#E6E8F0]">
          ĐĂNG NHẬP
        </h1>
        <p className="mt-1.5 text-center text-xs text-[#A5ACC4]">
          Dấu Trail Admin CMS
        </p>

        <div className="mt-6">
          <LoginForm adminBasePath={adminBasePath} />
        </div>
      </div>
    </div>
  );
}
