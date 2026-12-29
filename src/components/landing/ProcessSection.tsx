"use client";

import { Reveal } from "@/components/ui/Reveal";
import type { SiteContent } from "@/lib/schema";

export function ProcessSection({ steps }: { steps: SiteContent["process"] }) {
  if (!steps || steps.length === 0) return null;

  return (
    <section
      id="quy-trinh"
      className="topo-bg relative border-y border-[#2B334A] bg-[#141928] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#D8B49A]">
            Quy trình chế tác
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-[#E6E8F0] sm:text-4xl lg:text-5xl">
            Từ file GPX đến kỷ vật trên tay
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A5ACC4] sm:text-base">
            Chỉ cần một tin nhắn qua Messenger — mọi công đoạn dựng địa hình và hoàn thiện đều được cập nhật ảnh rõ ràng.
          </p>
        </Reveal>

        <div className="relative mt-12">
          <svg
            className="pointer-events-none absolute left-0 right-0 top-7 hidden h-8 w-full lg:block"
            viewBox="0 0 1200 40"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M60 22 C 220 2, 340 38, 480 20 S 760 2, 920 22 S 1060 36, 1140 18"
              fill="none"
              stroke="#E07A5F"
              strokeWidth="1.8"
              strokeDasharray="6 6"
              strokeOpacity="0.6"
            />
          </svg>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, idx) => (
              <Reveal key={idx} delay={idx * 0.06} className="relative">
                <div className="flex h-full flex-col rounded-xl border border-[#2B334A] bg-[#181E2E] p-6 transition-colors duration-150 hover:border-[#E07A5F]/60">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E07A5F]/40 bg-[#0E121D] font-mono text-base font-semibold tabular-nums text-[#E07A5F]">
                      0{idx + 1}
                    </span>
                    <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-[#D8B49A]">
                      CP 0{idx + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-[#E6E8F0]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A5ACC4]">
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
