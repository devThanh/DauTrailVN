import type { Metadata } from "next";
import { Be_Vietnam_Pro, Plus_Jakarta_Sans, Red_Hat_Mono } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  weight: ["600", "700", "800"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-jakarta",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const redHatMono = Red_Hat_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-red-hat-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dấu Trail — Trail Keepsake Studio • Việt Nam",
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
      className={`${plusJakartaSans.variable} ${beVietnamPro.variable} ${redHatMono.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[#0E121D] font-sans text-[#E6E8F0] antialiased selection:bg-[#E07A5F] selection:text-[#120A08]">
        {children}
      </body>
    </html>
  );
}
