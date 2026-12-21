"use client";

import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { MessengerIcon } from "@/components/ui/MessengerIcon";
import { messengerLink, trackContact } from "@/lib/messenger";
import type { SiteContent } from "@/lib/schema";

export function FloatingMessenger({
  settings,
}: {
  settings: SiteContent["settings"];
}) {
  const [showMobileBar, setShowMobileBar] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowMobileBar(window.scrollY > window.innerHeight * 0.55);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const floatHref = messengerLink(settings.messengerUrl, "floating_bubble");
  const mobileHref = messengerLink(settings.messengerUrl, "mobile_bar");

  return (
    <>
      {/* Floating Messenger bubble (always on desktop, also visible on mobile at top of page) */}
      <a
        href={floatHref}
        target="_blank"
        rel="noopener"
        onClick={() => trackContact("floating_bubble")}
        aria-label="Nhắn Facebook Messenger cho DautrailVN"
        className={`fixed bottom-6 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#D4FF3A] text-[#0A0D0B] shadow-[0_8px_32px_rgba(212,255,58,0.35)] transition hover:scale-105 sm:bottom-7 sm:right-7 sm:h-15 sm:w-15 ${
          showMobileBar ? "hidden sm:flex" : "flex"
        }`}
      >
        <span
          aria-hidden="true"
          className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-[#D4FF3A]"
        />
        <MessengerIcon className="relative h-7 w-7" />
      </a>

      {/* Mobile sticky bottom CTA bar after scrolling past hero */}
      {showMobileBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#1F2A22] bg-[#0A0D0B]/95 p-3 backdrop-blur-xl sm:hidden">
          <div className="flex items-center gap-2.5">
            <a
              href={mobileHref}
              target="_blank"
              rel="noopener"
              onClick={() => trackContact("mobile_bar")}
              className="btn-volt flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold"
            >
              <MessengerIcon className="h-5 w-5" />
              <span>Nhắn Messenger tư vấn</span>
            </a>
            {settings.phone && (
              <a
                href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                aria-label="Gọi điện"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#1F2A22] bg-[#121813] text-[#EDEFE8]"
              >
                <Phone className="h-5 w-5" />
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
