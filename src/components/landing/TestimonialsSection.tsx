"use client";

import { Quote } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import type { SiteContent } from "@/lib/schema";

export function TestimonialsSection({
  items,
}: {
  items: SiteContent["testimonials"];
}) {
  if (!items || items.length === 0) return null;

  return (
    <section
      id="khach-hang"
      className="relative border-t border-[#1F2A22] bg-[#0D120E] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4FF3A]">
            Cộng đồng runner chia sẻ
          </p>
          <h2 className="mt-2 font-display text-4xl uppercase leading-[0.98] text-[#EDEFE8] sm:text-5xl">
            Khách hàng nói gì
          </h2>
        </Reveal>

        <div className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 no-scrollbar md:grid md:grid-cols-2 lg:grid-cols-4">
          {items.map((t, idx) => (
            <Reveal
              key={t.id}
              delay={idx * 0.06}
              className="w-[84vw] shrink-0 snap-start md:w-auto"
            >
              <div className="flex h-full flex-col rounded-3xl border border-[#1F2A22] bg-[#121813] p-6">
                <Quote className="h-6 w-6 text-[#FF6A2B]/80" />
                <p className="mt-4 flex-1 text-sm leading-relaxed text-[#EDEFE8]/90">
                  &ldquo;{t.quote}&rdquo;
                </p>

                <div className="mt-6 flex items-center gap-3 border-t border-[#1F2A22] pt-4">
                  {t.avatarUrl ? (
                    <img
                      src={t.avatarUrl}
                      alt={t.name}
                      className="h-10 w-10 rounded-full object-cover ring-1 ring-[#1F2A22]"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D4FF3A]/15 font-display text-sm uppercase text-[#D4FF3A]">
                      {t.name.slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-[#EDEFE8]">
                      {t.name}
                    </div>
                    {t.race && (
                      <div className="truncate text-xs text-[#8A958C]">
                        {t.race}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
