"use client";

import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { MessengerIcon } from "@/components/ui/MessengerIcon";
import { messengerLink, trackContact, zaloLink } from "@/lib/messenger";
import type { SiteContent } from "@/lib/schema";

export function Footer({ settings }: { settings: SiteContent["settings"] }) {
  const msgHref = messengerLink(settings.messengerUrl, "footer");
  const zHref = zaloLink(settings.zalo || settings.phone);

  return (
    <footer className="border-t border-[#2B334A] bg-[#0B0E17] pb-24 pt-14 sm:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              {settings.logoUrl && (
                <img
                  src={settings.logoUrl}
                  alt={settings.brandName}
                  style={{ height: `${Math.min(settings.logoHeight || 36, 44)}px` }}
                  className="w-auto max-w-[180px] rounded-sm object-contain"
                />
              )}
              {(!settings.logoUrl || settings.showBrandNameWithLogo !== false) && (
                <div className="font-display text-xl font-bold uppercase tracking-tight text-[#E6E8F0]">
                  {settings.brandName}
                </div>
              )}
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#A5ACC4]">
              Mô hình địa hình route 3D, tượng vận động viên chạy trail và khung trưng bày huy chương chế tác theo yêu cầu.
            </p>
            {settings.address && (
              <p className="mt-4 flex items-center gap-2 text-xs text-[#A5ACC4]">
                <MapPin className="h-4 w-4 text-[#E07A5F]" />
                <span>{settings.address}</span>
              </p>
            )}
          </div>

          <div>
            <h3 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#D8B49A]">
              Liên hệ nhanh
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={msgHref}
                  target="_blank"
                  rel="noopener"
                  onClick={() => trackContact("footer")}
                  className="inline-flex items-center gap-2 font-medium text-[#E07A5F] transition hover:underline"
                >
                  <MessengerIcon className="h-4 w-4" />
                  <span>Facebook Messenger</span>
                </a>
              </li>
              {settings.facebookUrl && (
                <li>
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener"
                    className="text-[#E6E8F0]/85 transition hover:text-[#E07A5F]"
                  >
                    Fanpage Facebook
                  </a>
                </li>
              )}
              {settings.phone && (
                <li>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                    className="inline-flex items-center gap-2 text-[#E6E8F0]/85 transition hover:text-[#E07A5F]"
                  >
                    <Phone className="h-4 w-4" />
                    <span>{settings.phone}</span>
                  </a>
                </li>
              )}
              {zHref && (
                <li>
                  <a
                    href={zHref}
                    target="_blank"
                    rel="noopener"
                    className="text-[#E6E8F0]/85 transition hover:text-[#E07A5F]"
                  >
                    Chat qua Zalo
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#D8B49A]">
              Khám phá
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A5ACC4]">
              <li>
                <Link href="/#san-pham" className="transition hover:text-[#E6E8F0]">
                  Bộ sưu tập sản phẩm
                </Link>
              </li>
              <li>
                <Link href="/#quy-trinh" className="transition hover:text-[#E6E8F0]">
                  Quy trình đặt hàng
                </Link>
              </li>
              <li>
                <Link href="/#bo-suu-tap" className="transition hover:text-[#E6E8F0]">
                  Hình ảnh thực tế
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="transition hover:text-[#E6E8F0]">
                  Câu hỏi thường gặp
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#2B334A] pt-6 text-xs text-[#A5ACC4] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
          </p>
          <p className="font-mono text-[11px] text-[#7D85A1]">
            Trail Keepsake Studio • Việt Nam
          </p>
        </div>
      </div>
    </footer>
  );
}
