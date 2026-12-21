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
    <footer className="border-t border-[#1F2A22] bg-[#0A0D0B] pb-24 pt-14 sm:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              {settings.logoUrl && (
                <img
                  src={settings.logoUrl}
                  alt={settings.brandName}
                  style={{ height: `${Math.min(settings.logoHeight || 36, 44)}px` }}
                  className="w-auto max-w-[180px] object-contain"
                />
              )}
              {(!settings.logoUrl || settings.showBrandNameWithLogo !== false) && (
                <div className="font-display text-2xl uppercase tracking-wide text-[#EDEFE8]">
                  {settings.brandName}
                </div>
              )}
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#8A958C]">
              Mô hình địa hình route 3D, tượng vận động viên chạy trail và khung trưng bày huy chương chế tác theo yêu cầu.
            </p>
            {settings.address && (
              <p className="mt-4 flex items-center gap-2 text-xs text-[#8A958C]">
                <MapPin className="h-4 w-4 text-[#FF6A2B]" />
                <span>{settings.address}</span>
              </p>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A958C]">
              Liên hệ nhanh
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={msgHref}
                  target="_blank"
                  rel="noopener"
                  onClick={() => trackContact("footer")}
                  className="inline-flex items-center gap-2 text-[#D4FF3A] transition hover:underline"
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
                    className="text-[#EDEFE8]/85 transition hover:text-[#D4FF3A]"
                  >
                    Fanpage Facebook
                  </a>
                </li>
              )}
              {settings.phone && (
                <li>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                    className="inline-flex items-center gap-2 text-[#EDEFE8]/85 transition hover:text-[#D4FF3A]"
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
                    className="text-[#EDEFE8]/85 transition hover:text-[#D4FF3A]"
                  >
                    Chat qua Zalo
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A958C]">
              Khám phá
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#8A958C]">
              <li>
                <a href="#san-pham" className="transition hover:text-[#EDEFE8]">
                  Bộ sưu tập sản phẩm
                </a>
              </li>
              <li>
                <a href="#quy-trinh" className="transition hover:text-[#EDEFE8]">
                  Quy trình đặt hàng
                </a>
              </li>
              <li>
                <a href="#bo-suu-tap" className="transition hover:text-[#EDEFE8]">
                  Hình ảnh thực tế
                </a>
              </li>
              <li>
                <a href="#faq" className="transition hover:text-[#EDEFE8]">
                  Câu hỏi thường gặp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#1F2A22] pt-6 text-xs text-[#8A958C] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
          </p>
          <Link href="/admin" className="transition hover:text-[#EDEFE8]">
            Quản trị nội dung
          </Link>
        </div>
      </div>
    </footer>
  );
}
