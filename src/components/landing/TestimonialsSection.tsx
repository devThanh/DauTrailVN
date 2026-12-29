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
      className="relative border-t border-[#2B334A] bg-[#141928] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#D8B49A]">
            Cộng đồng runner chia sẻ
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-[#E6E8F0] sm:text-4xl lg:text-5xl">
            Khách hàng nói gì
          </h2>
        </Reveal>

        <div className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 no-scrollbar md:grid md:grid-cols-2 lg:grid-cols-4">
          {items.map((t, idx) => (
            <Reveal
              key={t.id}
              delay={idx * 0.05}
              className="w-[84vw] shrink-0 snap-start md:w-auto"
            >
              <div className="flex h-full flex-col rounded-xl border border-[#2B334A] bg-[#181E2E] p-6">
                <Quote className="h-5 w-5 text-[#E07A5F]" />
                <p className="mt-4 flex-1 text-sm leading-relaxed text-[#E6E8F0]/90">
                  &ldquo;{t.quote}&rdquo;
                </p>

                <div className="mt-6 flex items-center gap-3 border-t border-[#2B334A] pt-4">
                  {t.avatarUrl ? (
                    <img
                      src={t.avatarUrl}
                      alt={t.name}
                      className="h-10 w-10 rounded-full object-cover ring-1 ring-[#2B334A]"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#2B334A] bg-[#0E121D] font-mono text-sm font-semibold uppercase text-[#D8B49A]">
                      {t.name.slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#E6E8F0]">
                      {t.name}
                    </div>
                    {t.race && (
                      <div className="truncate font-mono text-[11px] text-[#A5ACC4]">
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
