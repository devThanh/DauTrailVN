"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { MessengerIcon } from "@/components/ui/MessengerIcon";
import { messengerLink, trackContact } from "@/lib/messenger";
import type { SiteContent } from "@/lib/schema";

const NAV_LINKS = [
  { href: "/#san-pham", label: "Sản phẩm" },
  { href: "/#quy-trinh", label: "Quy trình" },
  { href: "/#bo-suu-tap", label: "Hình thực tế" },
  { href: "/#khach-hang", label: "Khách hàng" },
  { href: "/#faq", label: "FAQ" },
];

export function Navbar({ settings }: { settings: SiteContent["settings"] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const href = messengerLink(settings.messengerUrl, "nav");

  return (
    <header
      className={`sticky top-0 z-40 border-b border-[#2B334A] transition-colors duration-150 ${
        scrolled ? "bg-[#0E121D]/95 backdrop-blur-md" : "bg-[#0E121D]"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/#top" className="group flex items-center gap-2.5">
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.brandName}
              style={{ height: `${settings.logoHeight || 36}px` }}
              className="w-auto max-w-[180px] rounded-sm object-contain transition group-hover:opacity-90"
            />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#2B334A] bg-[#181E2E] text-[#E07A5F]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M2 18L8.5 7l4.2 6.8L16.5 9 22 18H2z" strokeLinejoin="round" />
                <path d="M6.5 18c1.5-2.5 3.5-3.5 5.5-2s3.5 0.5 5-2" stroke="#D8B49A" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
          )}
          {(!settings.logoUrl || settings.showBrandNameWithLogo !== false) && (
            <span className="font-display text-lg font-bold uppercase tracking-tight text-[#E6E8F0]">
              {settings.brandName}
            </span>
          )}
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-[#A5ACC4] transition-colors duration-150 hover:text-[#E6E8F0]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={href}
            target="_blank"
            rel="noopener"
            onClick={() => trackContact("nav")}
            className="btn-volt inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold sm:px-5 sm:py-2.5 sm:text-sm"
          >
            <MessengerIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Nhắn Messenger</span>
            <span className="sm:hidden">Inbox</span>
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Mở menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#2B334A] bg-[#181E2E] text-[#E6E8F0] lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#2B334A] bg-[#0E121D] px-4 pb-4 pt-2 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-[#E6E8F0] transition hover:bg-[#181E2E]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
