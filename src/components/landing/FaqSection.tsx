import { ChevronDown } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import type { SiteContent } from "@/lib/schema";

export function FaqSection({ items }: { items: SiteContent["faq"] }) {
  if (!items || items.length === 0) return null;

  return (
    <section id="faq" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FF6A2B]">
            Câu hỏi thường gặp
          </p>
          <h2 className="mt-2 font-display text-4xl uppercase leading-[0.98] text-[#EDEFE8] sm:text-5xl">
            Giải đáp nhanh trước khi đặt
          </h2>
        </Reveal>

        <div className="mt-10 space-y-3">
          {items.map((item) => (
            <details
              key={item.id}
              className="group rounded-2xl border border-[#1F2A22] bg-[#121813] transition open:border-[#D4FF3A]/40"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold text-[#EDEFE8] marker:hidden">
                <span>{item.q}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-[#8A958C] transition duration-200 group-open:rotate-180 group-open:text-[#D4FF3A]" />
              </summary>
              <div className="border-t border-[#1F2A22] px-6 py-4 text-sm leading-relaxed text-[#8A958C]">
                {item.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
