"use client";

import { ArrowDownRight } from "lucide-react";
import { TerrainHeroClient } from "@/components/three/TerrainHeroClient";
import { MessengerIcon } from "@/components/ui/MessengerIcon";
import { messengerLink, trackContact } from "@/lib/messenger";
import type { SiteContent } from "@/lib/schema";

export function HeroSection({
  hero,
  settings,
}: {
  hero: SiteContent["hero"];
  settings: SiteContent["settings"];
}) {
  const href = messengerLink(settings.messengerUrl, "hero");

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#0A0D0B] pt-20 pb-12 sm:pb-16"
    >
      {/* Full-bleed Three.js 3D topographic route model */}
      <div className="absolute inset-0 z-0">
        <TerrainHeroClient />
      </div>

      {/* Readability gradient masks over the 3D scene */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#0A0D0B] via-[#0A0D0B]/75 to-transparent lg:via-[#0A0D0B]/50" />
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0A0D0B] via-transparent to-[#0A0D0B]/40" />

      <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-1 items-end gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left editorial typography */}
        <div className="lg:col-span-7">
          {hero.eyebrow && (
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#1F2A22] bg-[#121813]/85 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#FF6A2B] shadow-[0_0_10px_#FF6A2B]" />
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#EDEFE8]/85">
                {hero.eyebrow}
              </span>
            </div>
          )}

          <h1 className="font-display text-[clamp(3.1rem,8.4vw,6.8rem)] uppercase leading-[0.94] tracking-tight text-[#EDEFE8]">
            <span className="block">{hero.title}</span>
            {hero.highlight && (
              <span className="mt-1 block text-[#D4FF3A] drop-shadow-[0_0_32px_rgba(212,255,58,0.2)]">
                {hero.highlight}
              </span>
            )}
          </h1>

          {hero.subtitle && (
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#EDEFE8]/80 sm:text-lg">
              {hero.subtitle}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={href}
              target="_blank"
              rel="noopener"
              onClick={() => trackContact("hero")}
              className="btn-volt inline-flex items-center gap-2.5 rounded-full px-7 py-4 text-base font-bold"
            >
              <MessengerIcon className="h-5 w-5" />
              <span>{hero.ctaLabel}</span>
            </a>

            {hero.secondaryCtaLabel && (
              <a
                href="#san-pham"
                className="inline-flex items-center gap-2 rounded-full border border-[#1F2A22] bg-[#121813]/75 px-6 py-4 text-sm font-semibold text-[#EDEFE8] backdrop-blur-md transition hover:border-[#D4FF3A]/60 hover:text-[#D4FF3A]"
              >
                <span>{hero.secondaryCtaLabel}</span>
                <ArrowDownRight className="h-4 w-4" />
              </a>
            )}
          </div>

          <p className="mt-5 flex items-center gap-2 text-xs text-[#8A958C]">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#D4FF3A]" />
            Tương tác: Di chuột để nghiêng mô hình 3D địa hình • Phản hồi Messenger nhanh
          </p>
        </div>

        {/* Right bottom topographic HUD telemetry card */}
        <div className="lg:col-span-5 lg:flex lg:justify-end">
          <div className="w-full max-w-sm rounded-2xl border border-[#1F2A22] bg-[#121813]/80 p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#FF6A2B]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EDEFE8]/85">
                  {hero.routeName || "LIVE 3D PREVIEW"}
                </span>
              </div>
              <span className="rounded bg-[#D4FF3A]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#D4FF3A]">
                GPX 3D
              </span>
            </div>

            {/* Crisp SVG elevation profile graphic */}
            <svg
              viewBox="0 0 320 68"
              className="mt-4 h-16 w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="elevFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#FF6A2B" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#FF6A2B" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="0" y1="62" x2="320" y2="62" stroke="#1F2A22" strokeWidth="1" />
              <line x1="0" y1="36" x2="320" y2="36" stroke="#1F2A22" strokeDasharray="3 4" strokeWidth="1" />
              <path
                d="M0 58 L24 52 L48 55 L74 38 L98 43 L126 24 L152 31 L178 10 L204 22 L232 18 L256 35 L284 44 L320 56 L320 62 L0 62 Z"
                fill="url(#elevFill)"
              />
              <path
                d="M0 58 L24 52 L48 55 L74 38 L98 43 L126 24 L152 31 L178 10 L204 22 L232 18 L256 35 L284 44 L320 56"
                fill="none"
                stroke="#FF6A2B"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="178" cy="10" r="3.5" fill="#D4FF3A" />
              <circle cx="178" cy="10" r="7" fill="#D4FF3A" fillOpacity="0.24" />
            </svg>

            {hero.stats.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-3 border-t border-[#1F2A22] pt-3.5">
                {hero.stats.slice(0, 3).map((st, idx) => (
                  <div key={idx}>
                    <div className="text-[10px] uppercase tracking-wider text-[#8A958C]">
                      {st.label}
                    </div>
                    <div className="mt-0.5 tabular-nums text-sm font-bold text-[#EDEFE8] sm:text-base">
                      {st.value}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
