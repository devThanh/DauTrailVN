"use client";

import { useState } from "react";
import { Lightbox } from "@/components/ui/Lightbox";
import { Reveal } from "@/components/ui/Reveal";
import type { SiteContent } from "@/lib/schema";

export function GallerySection({ items }: { items: SiteContent["gallery"] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (!items || items.length === 0) return null;

  return (
    <section id="bo-suu-tap" className="relative bg-[#0E121D] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#D8B49A]">
              Chi tiết hoàn thiện
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-[#E6E8F0] sm:text-4xl lg:text-5xl">
              Góc nhìn cận cảnh
            </h2>
          </div>
          <p className="font-mono text-xs text-[#A5ACC4]">
            Bấm vào từng ảnh để xem chi tiết kích thước lớn
          </p>
        </Reveal>

        <div className="mt-10 columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-4">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group relative block w-full break-inside-avoid overflow-hidden rounded-xl border border-[#2B334A] bg-[#131826] text-left transition-colors duration-150 hover:border-[#E07A5F]/60"
            >
              <img
                src={item.url}
                alt={item.caption || "Ảnh thực tế Dấu Trail"}
                className="w-full object-cover transition duration-500 ease-out group-hover:scale-105"
              />
              {item.caption && (
                <div className="border-t border-[#2B334A] bg-[#131826] px-3.5 py-2.5">
                  <p className="text-xs leading-snug text-[#A5ACC4] group-hover:text-[#E6E8F0]">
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
