import type { Metadata } from "next";
import { Anton, Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin", "vietnamese"],
  variable: "--font-anton",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DautrailVN — Mô hình Route 3D & Kỷ vật Chạy Trail",
  description:
    "Chế tác mô hình địa hình route 3D từ file GPX, tượng vận động viên và khung huy chương chạy trail.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${anton.variable} ${beVietnamPro.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[#0A0D0B] font-sans text-[#EDEFE8] antialiased selection:bg-[#D4FF3A] selection:text-[#0A0D0B]">
        {children}
      </body>
    </html>
  );
}
