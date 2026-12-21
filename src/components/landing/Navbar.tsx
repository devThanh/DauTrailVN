"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { MessengerIcon } from "@/components/ui/MessengerIcon";
import { messengerLink, trackContact } from "@/lib/messenger";
import type { SiteContent } from "@/lib/schema";

const NAV_LINKS = [
  { href: "#san-pham", label: "Sản phẩm" },
  { href: "#quy-trinh", label: "Quy trình" },
  { href: "#bo-suu-tap", label: "Hình thực tế" },
  { href: "#khach-hang", label: "Khách hàng" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar({ settings }: { settings: SiteContent["settings"] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const href = messengerLink(settings.messengerUrl, "nav");

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#1F2A22]/90 bg-[#0A0D0B]/85 backdrop-blur-xl"
          : "bg-gradient-to-b from-[#0A0D0B]/85 via-[#0A0D0B]/40 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#top" className="group flex items-center gap-2.5">
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.brandName}
              style={{ height: `${settings.logoHeight || 36}px` }}
              className="w-auto max-w-[180px] object-contain"
            />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4FF3A]/40 bg-[#121813] text-[#D4FF3A]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M2 18L8.5 7l4.2 6.8L16.5 9 22 18H2z" strokeLinejoin="round" />
                <path d="M6.5 18c1.5-2.5 3.5-3.5 5.5-2s3.5 0.5 5-2" stroke="#FF6A2B" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
          )}
          {(!settings.logoUrl || settings.showBrandNameWithLogo !== false) && (
            <span className="font-display text-xl uppercase tracking-wide text-[#EDEFE8]">
              {settings.brandName}
            </span>
          )}
        </a>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#8A958C] transition hover:text-[#EDEFE8]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={href}
            target="_blank"
            rel="noopener"
            onClick={() => trackContact("nav")}
            className="btn-volt inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold sm:px-5 sm:py-2.5"
          >
            <MessengerIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Nhắn Messenger</span>
            <span className="sm:hidden">Inbox</span>
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Mở menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1F2A22] bg-[#121813]/80 text-[#EDEFE8] lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#1F2A22] bg-[#0A0D0B]/95 px-4 pb-5 pt-3 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#EDEFE8] transition hover:bg-[#121813]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
