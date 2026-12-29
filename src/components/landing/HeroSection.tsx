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
      className="topo-bg relative overflow-hidden bg-[#0E121D] py-12 lg:py-20"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Copy (Stitch Alpine Keepsake Studio) */}
          <div className="flex flex-col gap-6 lg:col-span-6">
            {hero.eyebrow && (
              <div className="inline-flex items-center gap-2 self-start rounded-sm border border-[#2B334A] bg-[#181E2E] px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#E07A5F]" />
                <span className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#D8B49A]">
                  {hero.eyebrow}
                </span>
              </div>
            )}

            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-[-0.025em] text-[#E6E8F0] sm:text-5xl lg:text-[62px]">
              <span>{hero.title} </span>
              {hero.highlight && (
                <span className="italic text-[#E07A5F]">{hero.highlight}</span>
              )}
            </h1>

            {hero.subtitle && (
              <p className="max-w-prose text-base leading-relaxed text-[#A5ACC4]">
                {hero.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href={href}
                target="_blank"
                rel="noopener"
                onClick={() => trackContact("hero")}
                className="btn-volt inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold sm:text-base"
              >
                <MessengerIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>{hero.ctaLabel}</span>
              </a>

              {hero.secondaryCtaLabel && (
                <a
                  href="#san-pham"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#2B334A] bg-[#1F2638] px-6 py-3 text-sm font-semibold text-[#E6E8F0] transition-colors duration-150 hover:border-[#E07A5F] hover:text-[#E07A5F] sm:text-base"
                >
                  <span>{hero.secondaryCtaLabel}</span>
                  <ArrowDownRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {/* Right Framed 3D Three.js Stage + Integrated GPX Telemetry Strip */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-[#2B334A] bg-[#181E2E]">
              <div className="relative aspect-[16/11] w-full bg-[#131826]">
                <TerrainHeroClient />
                <span className="pointer-events-none absolute bottom-3 left-3 rounded-sm border border-[#2B334A] bg-[#0E121D]/85 px-2.5 py-1 font-mono text-[11px] text-[#A5ACC4] backdrop-blur-sm">
                  3D INTERACTIVE • DI CHUỘT ĐỂ NGHIÊNG MÔ HÌNH
                </span>
              </div>

              {/* Integrated GPX Telemetry Strip */}
              <div className="flex flex-col gap-4 border-t border-[#2B334A] bg-[#131826] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#E07A5F]" />
                    <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#E6E8F0]">
                      {hero.routeName || "FANSIPAN • 100KM RIDGE"}
                    </span>
                  </div>
                  <span className="rounded-sm border border-[#2B334A] bg-[#141928] px-2 py-0.5 font-mono text-[11px] font-medium text-[#D8B49A]">
                    GPX 3D
                  </span>
                </div>

                {/* Elevation Profile SVG */}
                <svg
                  viewBox="0 0 400 54"
                  className="h-12 w-full"
                  fill="none"
                  aria-label="Biểu đồ độ cao cung đường"
                >
                  <defs>
                    <linearGradient id="stitchElevFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#E07A5F" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#E07A5F" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 46 L35 42 L72 34 L110 38 L155 24 L195 28 L242 10 L288 22 L332 30 L370 36 L400 44 L400 52 L0 52 Z"
                    fill="url(#stitchElevFill)"
                  />
                  <path
                    d="M0 46 L35 42 L72 34 L110 38 L155 24 L195 28 L242 10 L288 22 L332 30 L370 36 L400 44"
                    stroke="#E07A5F"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="242" cy="10" r="4" fill="#D8B49A" />
                </svg>

                {hero.stats.length > 0 && (
                  <div className="grid grid-cols-3 gap-4 border-t border-[#2B334A] pt-4">
                    {hero.stats.slice(0, 3).map((st, idx) => (
                      <div key={idx} className="flex flex-col">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#A5ACC4]">
                          {st.label}
                        </span>
                        <span className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#E6E8F0] sm:text-base">
                          {st.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
