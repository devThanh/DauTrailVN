import type { Metadata } from "next";
import { SupplierLoginForm } from "@/components/production/SupplierLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đăng nhập Nhà cung cấp — Dấu Trail",
  robots: { index: false, follow: false },
};

export default function SupplierLoginPage() {
  return (
    <div className="topo-bg flex min-h-screen items-center justify-center bg-[#0E121D] px-4 py-12 text-[#E6E8F0]">
      <div className="w-full max-w-md rounded-xl border border-[#2B334A] bg-[#181E2E] p-7 sm:p-8">
        <div className="flex items-center justify-between">
          <span className="rounded-sm border border-[#2B334A] bg-[#131826] px-2.5 py-1 font-mono text-[11px] font-medium uppercase text-[#D8B49A]">
            Cổng sản xuất NCC
          </span>
          <img
            src="/images/dautrail-logo.webp"
            alt="Logo Dấu Trail"
            className="h-8 w-8 rounded-sm border border-[#2B334A] object-cover"
          />
        </div>

        <h1 className="mt-6 text-center font-display text-2xl font-bold uppercase tracking-tight text-[#E6E8F0] sm:text-3xl">
          ĐĂNG NHẬP XƯỞNG
        </h1>
        <p className="mt-1.5 text-center text-xs text-[#A5ACC4]">
          Dùng tài khoản do Dấu Trail cấp để cập nhật tiến độ đơn hàng.
        </p>

        <div className="mt-6">
          <SupplierLoginForm />
        </div>
      </div>
    </div>
  );
}
