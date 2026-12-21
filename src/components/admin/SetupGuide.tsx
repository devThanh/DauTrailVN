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
    <div className="min-h-screen bg-[#0A0D0B] px-4 py-14 text-[#EDEFE8]">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[#8A958C] transition hover:text-[#D4FF3A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại Landing Page</span>
        </Link>

        <div className="mt-6 rounded-3xl border border-[#1F2A22] bg-[#121813] p-6 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FF6A2B]/40 bg-[#FF6A2B]/10 px-3 py-1 text-xs font-semibold text-[#FF6A2B]">
            Chưa kết nối Supabase
          </span>
          <h1 className="mt-4 font-display text-3xl uppercase tracking-wide sm:text-4xl">
            Cài đặt trang Admin DautrailVN
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#8A958C]">
            Landing page hiện đang chạy bằng dữ liệu mẫu tích hợp sẵn. Làm theo 4 bước dưới đây để kích hoạt đăng nhập Admin, chỉnh sửa toàn bộ nội dung và upload ảnh trực tiếp lên cloud:
          </p>

          <div className="mt-8 space-y-4">
            {steps.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex gap-4 rounded-2xl border border-[#1F2A22] bg-[#0A0D0B] p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D4FF3A]/10 text-[#D4FF3A]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#EDEFE8]">{title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#8A958C]">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <pre className="mt-6 overflow-x-auto rounded-2xl border border-[#1F2A22] bg-[#0A0D0B] p-4 text-xs text-[#D4FF3A]">
{`NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
ADMIN_EMAILS=you@example.com`}
          </pre>

          <p className="mt-4 text-xs text-[#8A958C]">
            Sau khi thêm biến môi trường, khởi động lại <code className="text-[#EDEFE8]">npm run dev</code> (hoặc Redeploy trên Vercel) là trang <code className="text-[#EDEFE8]">/admin</code> sẽ sẵn sàng.
          </p>
        </div>
      </div>
    </div>
  );
}
