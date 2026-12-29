import Link from "next/link";
import { ArrowLeft, Database, KeyRound, ShieldCheck, Upload } from "lucide-react";

export function SetupGuide() {
  const steps = [
    {
      icon: Database,
      title: "1. Tạo project Supabase (miễn phí)",
      desc: "Truy cập supabase.com, tạo một project mới ở khu vực Singapore để tốc độ tải tại Việt Nam nhanh nhất.",
    },
    {
      icon: ShieldCheck,
      title: "2. Chạy SQL khởi tạo bảng & kho ảnh",
      desc: "Mở SQL Editor trong Supabase Dashboard, copy toàn bộ nội dung file supabase/schema.sql trong project này và nhấn Run. Lệnh sẽ tạo bảng site_content và bucket lưu ảnh media.",
    },
    {
      icon: KeyRound,
      title: "3. Tạo tài khoản Admin & tắt tự đăng ký",
      desc: "Vào Authentication → Users → Add user để tạo email/mật khẩu đăng nhập. Sau đó vào Authentication → Sign In / Providers tắt mục Allow new users to sign up.",
    },
    {
      icon: Upload,
      title: "4. Điền biến môi trường (.env.local / Vercel)",
      desc: "Copy .env.example thành .env.local rồi điền NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY và ADMIN_EMAILS. Khi deploy lên Vercel, thêm đúng 3 biến này trong Project Settings → Environment Variables.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0E121D] px-4 py-14 text-[#E6E8F0]">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[#A5ACC4] transition hover:text-[#E07A5F]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại Landing Page</span>
        </Link>

        <div className="mt-6 rounded-3xl border border-[#2B334A] bg-[#131826] p-6 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D8B49A]/40 bg-[#D8B49A]/10 px-3 py-1 text-xs font-semibold text-[#D8B49A]">
            Chưa kết nối Supabase
          </span>
          <h1 className="mt-4 font-display text-3xl uppercase tracking-wide sm:text-4xl">
            Cài đặt trang Admin DautrailVN
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#A5ACC4]">
            Landing page hiện đang chạy bằng dữ liệu mẫu tích hợp sẵn. Làm theo 4 bước dưới đây để kích hoạt đăng nhập Admin, chỉnh sửa toàn bộ nội dung và upload ảnh trực tiếp lên cloud:
          </p>

          <div className="mt-8 space-y-4">
            {steps.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex gap-4 rounded-2xl border border-[#2B334A] bg-[#0E121D] p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E07A5F]/10 text-[#E07A5F]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#E6E8F0]">{title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#A5ACC4]">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <pre className="mt-6 overflow-x-auto rounded-2xl border border-[#2B334A] bg-[#0E121D] p-4 text-xs text-[#E07A5F]">
{`NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
ADMIN_EMAILS=you@example.com`}
          </pre>

          <p className="mt-4 text-xs text-[#A5ACC4]">
            Sau khi thêm biến môi trường, khởi động lại <code className="text-[#E6E8F0]">npm run dev</code> (hoặc Redeploy trên Vercel) là trang <code className="text-[#E6E8F0]">/admin</code> sẽ sẵn sàng.
          </p>
        </div>
      </div>
    </div>
  );
}
