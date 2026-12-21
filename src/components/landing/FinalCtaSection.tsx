"use client";

import { MessengerIcon } from "@/components/ui/MessengerIcon";
import { Reveal } from "@/components/ui/Reveal";
import { messengerLink, trackContact } from "@/lib/messenger";
import type { SiteContent } from "@/lib/schema";

export function FinalCtaSection({
  finalCta,
  settings,
}: {
  finalCta: SiteContent["finalCta"];
  settings: SiteContent["settings"];
}) {
  const href = messengerLink(settings.messengerUrl, "final");

  return (
    <section className="topo-bg relative overflow-hidden border-t border-[#1F2A22] bg-[#0D120E] py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4FF3A]/10 blur-[120px]" />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FF6A2B]/40 bg-[#FF6A2B]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FF6A2B]">
            Sẵn sàng dựng mẫu riêng cho bạn
          </span>

          <h2 className="mt-6 font-display text-[clamp(2.5rem,6.5vw,5.2rem)] uppercase leading-[0.96] tracking-tight text-[#EDEFE8]">
            {finalCta.title}
          </h2>

          {finalCta.subtitle && (
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#EDEFE8]/75 sm:text-lg">
              {finalCta.subtitle}
            </p>
          )}

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href={href}
              target="_blank"
              rel="noopener"
              onClick={() => trackContact("final")}
              className="btn-volt inline-flex w-full items-center justify-center gap-3 rounded-full px-10 py-5 text-lg font-bold sm:w-auto"
            >
              <MessengerIcon className="h-6 w-6" />
              <span>{finalCta.ctaLabel}</span>
            </a>
          </div>

          <p className="mt-5 text-xs text-[#8A958C]">
            Tư vấn 1-1 qua Facebook Messenger • Xem trước bản 3D trước khi chế tác
          </p>
        </Reveal>
      </div>
    </section>
  );
}
