"use client";

import { useState } from "react";
import { Lightbox } from "@/components/ui/Lightbox";
import { Reveal } from "@/components/ui/Reveal";
import type { SiteContent } from "@/lib/schema";

export function GallerySection({ items }: { items: SiteContent["gallery"] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (!items || items.length === 0) return null;

  return (
    <section id="bo-suu-tap" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4FF3A]">
              Chi tiết hoàn thiện
            </p>
            <h2 className="mt-2 font-display text-4xl uppercase leading-[0.98] text-[#EDEFE8] sm:text-5xl">
              Góc nhìn cận cảnh
            </h2>
          </div>
          <p className="text-sm text-[#8A958C]">
            Bấm vào từng ảnh để xem chi tiết kích thước lớn
          </p>
        </Reveal>

        <div className="mt-10 columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-4">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-[#1F2A22] bg-[#121813] text-left transition hover:border-[#D4FF3A]/50"
            >
              <img
                src={item.url}
                alt={item.caption || "Ảnh thực tế DautrailVN"}
                className="w-full object-cover transition duration-700 ease-out group-hover:scale-105"
              />
              {item.caption && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4 opacity-90 transition group-hover:opacity-100">
                  <p className="text-xs leading-snug text-[#EDEFE8]">
                    {item.caption}
                  </p>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {activeIndex !== null && (
        <Lightbox
          images={items.map((i) => ({ url: i.url, caption: i.caption }))}
          index={activeIndex}
          onClose={() => setActiveIndex(null)}
          onChange={setActiveIndex}
        />
      )}
    </section>
  );
}
