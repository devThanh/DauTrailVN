"use client";

import { Reveal } from "@/components/ui/Reveal";
import type { SiteContent } from "@/lib/schema";

export function ProcessSection({ steps }: { steps: SiteContent["process"] }) {
  if (!steps || steps.length === 0) return null;

  return (
    <section
      id="quy-trinh"
      className="topo-bg relative border-y border-[#1F2A22] bg-[#0D120E] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FF6A2B]">
            Quy trình đặt làm
          </p>
          <h2 className="mt-2 font-display text-4xl uppercase leading-[0.98] text-[#EDEFE8] sm:text-5xl">
            Từ file GPX đến kỷ vật trên tay
          </h2>
          <p className="mt-3 text-sm text-[#8A958C] sm:text-base">
            Chỉ cần một tin nhắn qua Messenger — mọi công đoạn dựng địa hình và hoàn thiện đều được cập nhật ảnh rõ ràng.
          </p>
        </Reveal>

        <div className="relative mt-14">
          {/* Dashed route connector line on desktop */}
          <svg
            className="pointer-events-none absolute left-0 right-0 top-7 hidden h-8 w-full lg:block"
            viewBox="0 0 1200 40"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M60 22 C 220 2, 340 38, 480 20 S 760 2, 920 22 S 1060 36, 1140 18"
              fill="none"
              stroke="#FF6A2B"
              strokeWidth="2"
              strokeDasharray="8 8"
              strokeOpacity="0.6"
            />
          </svg>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, idx) => (
              <Reveal key={idx} delay={idx * 0.08} className="relative">
                <div className="flex h-full flex-col rounded-3xl border border-[#1F2A22] bg-[#121813]/90 p-6 backdrop-blur-sm transition hover:border-[#FF6A2B]/50">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FF6A2B]/40 bg-[#FF6A2B]/10 font-display text-xl tabular-nums text-[#FF6A2B]">
                      0{idx + 1}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-[#8A958C]">
                      CP {idx + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#EDEFE8]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#8A958C]">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
