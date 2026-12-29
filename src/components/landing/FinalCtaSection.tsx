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
    <section className="topo-bg relative overflow-hidden border-t border-[#2B334A] bg-[#141928] py-20 sm:py-28">
      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-sm border border-[#2B334A] bg-[#181E2E] px-3.5 py-1.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#D8B49A]">
            Sẵn sàng dựng mẫu riêng cho bạn
          </span>

          <h2 className="mt-6 font-display text-3xl font-bold leading-[1.08] tracking-tight text-[#E6E8F0] sm:text-5xl">
            {finalCta.title}
          </h2>

          {finalCta.subtitle && (
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#A5ACC4]">
              {finalCta.subtitle}
            </p>
          )}

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href={href}
              target="_blank"
              rel="noopener"
              onClick={() => trackContact("final")}
              className="btn-volt inline-flex w-full items-center justify-center gap-2.5 rounded-full px-8 py-4 text-base font-semibold sm:w-auto"
            >
              <MessengerIcon className="h-5 w-5" />
              <span>{finalCta.ctaLabel}</span>
            </a>
          </div>

          <p className="mt-5 font-mono text-xs text-[#A5ACC4]">
            Tư vấn 1-1 qua Facebook Messenger • Xem trước bản 3D trước khi chế tác
          </p>
        </Reveal>
      </div>
    </section>
  );
}
