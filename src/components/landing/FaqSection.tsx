import { ChevronDown } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import type { SiteContent } from "@/lib/schema";

export function FaqSection({ items }: { items: SiteContent["faq"] }) {
  if (!items || items.length === 0) return null;

  return (
    <section id="faq" className="relative bg-[#0E121D] py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#D8B49A]">
            Câu hỏi thường gặp
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-[#E6E8F0] sm:text-4xl lg:text-5xl">
            Giải đáp nhanh trước khi đặt
          </h2>
        </Reveal>

        <div className="mt-10 space-y-3">
          {items.map((item) => (
            <details
              key={item.id}
              className="group rounded-xl border border-[#2B334A] bg-[#131826] transition-colors duration-150 open:border-[#E07A5F]/60"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-[#E6E8F0] marker:hidden sm:text-base">
                <span>{item.q}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-[#A5ACC4] transition duration-200 group-open:rotate-180 group-open:text-[#E07A5F]" />
              </summary>
              <div className="border-t border-[#2B334A] px-6 py-4 text-sm leading-relaxed text-[#A5ACC4]">
                {item.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
