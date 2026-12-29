"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Expand } from "lucide-react";
import { MessengerIcon } from "@/components/ui/MessengerIcon";
import { Lightbox, type LightboxImage } from "@/components/ui/Lightbox";
import { Reveal } from "@/components/ui/Reveal";
import { messengerLink, trackContact } from "@/lib/messenger";
import type { SiteContent } from "@/lib/schema";

export function ProductShowcase({
  categories,
  products,
  settings,
}: {
  categories: SiteContent["categories"];
  products: SiteContent["products"];
  settings: SiteContent["settings"];
}) {
  const [activeCat, setActiveCat] = useState<string>("all");
  const [lightbox, setLightbox] = useState<{
    images: LightboxImage[];
    index: number;
  } | null>(null);

  const activeCategories = categories.filter((c) => c.isActive !== false);
  const activeCatIds = new Set(activeCategories.map((c) => c.id));

  const publicProducts = products.filter(
    (p) => p.status !== "draft" && (activeCatIds.size === 0 || activeCatIds.has(p.categoryId))
  );

  const visibleProducts =
    activeCat === "all"
      ? publicProducts
      : publicProducts.filter((p) => p.categoryId === activeCat);

  const getCategoryName = (id: string) =>
    activeCategories.find((c) => c.id === id)?.name ?? "";

  return (
    <section id="san-pham" className="relative bg-[#0E121D] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#D8B49A]">
              Bộ sưu tập kỷ vật trail
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-[#E6E8F0] sm:text-4xl lg:text-5xl">
              Mỗi cung đường — Một tác phẩm
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#A5ACC4] sm:text-base">
            Chọn mẫu bạn ưng ý để xem thông số chi tiết hoặc bấm nhắn Messenger. Dấu Trail dựng mô phỏng 3D riêng theo đúng cự ly và tên giải của bạn.
          </p>
        </Reveal>

        {/* Category Filter Chips */}
        <div className="mt-8 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors duration-150 sm:text-sm ${
              activeCat === "all"
                ? "border-[#E07A5F] bg-[#E07A5F] text-[#120A08]"
                : "border-[#2B334A] bg-[#181E2E] text-[#A5ACC4] hover:border-[#E07A5F]/60 hover:text-[#E6E8F0]"
            }`}
          >
            Tất cả ({publicProducts.length})
          </button>
          {activeCategories.map((cat) => {
            const count = publicProducts.filter((p) => p.categoryId === cat.id).length;
            const active = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors duration-150 sm:text-sm ${
                  active
                    ? "border-[#E07A5F] bg-[#E07A5F] text-[#120A08]"
                    : "border-[#2B334A] bg-[#181E2E] text-[#A5ACC4] hover:border-[#E07A5F]/60 hover:text-[#E6E8F0]"
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product, idx) => {
            const primaryImg = product.images[0] || "/images/route-model-hero.jpg";
            const secondaryImg = product.images[1];
            const slug = product.slug || product.id;
            const ref = `product_${slug}`;
            const ctaHref = messengerLink(settings.messengerUrl, ref);
            const isOutOfStock = product.status === "out_of_stock";

            return (
              <Reveal key={product.id} delay={(idx % 3) * 0.05}>
                <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#2B334A] bg-[#131826] transition-colors duration-150 hover:border-[#7D85A1]">
                  <button
                    type="button"
                    onClick={() => {
                      if (product.images.length === 0) return;
                      setLightbox({
                        images: product.images.map((url) => ({
                          url,
                          caption: product.name,
                        })),
                        index: 0,
                      });
                    }}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B0E17] text-left"
                    aria-label={`Xem ảnh ${product.name}`}
                  >
                    <img
                      src={primaryImg}
                      alt={product.name}
                      className={`h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105 ${
                        secondaryImg ? "group-hover:opacity-0" : ""
                      } ${isOutOfStock ? "opacity-60 grayscale-[35%]" : ""}`}
                    />
                    {secondaryImg && (
                      <img
                        src={secondaryImg}
                        alt={`${product.name} - góc 2`}
                        className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 ease-out group-hover:scale-105 group-hover:opacity-100"
                      />
                    )}

                    <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                      <span className="rounded-sm border border-[#2B334A] bg-[#0E121D]/90 px-2 py-0.5 font-mono text-[11px] font-medium text-[#D8B49A]">
                        DT-0{idx + 1}
                      </span>
                      {isOutOfStock ? (
                        <span className="rounded-sm border border-[#2B334A] bg-[#0E121D]/90 px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase text-[#A5ACC4]">
                          Tạm hết hàng
                        </span>
                      ) : (
                        product.badge && (
                          <span className="rounded-sm border border-[#E07A5F]/40 bg-[#0E121D]/90 px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase text-[#E07A5F]">
                            {product.badge}
                          </span>
                        )
                      )}
                    </div>

                    <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-md border border-[#2B334A] bg-[#0E121D]/85 text-[#E6E8F0] opacity-0 transition group-hover:opacity-100">
                      <Expand className="h-4 w-4" />
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[#A5ACC4]">
                      <span>{getCategoryName(product.categoryId)}</span>
                      <Link
                        href={`/san-pham/${slug}`}
                        className="inline-flex items-center gap-1 text-[#D8B49A] transition-colors hover:text-[#E07A5F]"
                      >
                        <span>Chi tiết</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <Link href={`/san-pham/${slug}`} className="group/title mt-2 block">
                      <h3 className="text-lg font-semibold leading-snug text-[#E6E8F0] transition-colors group-hover/title:text-[#E07A5F]">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#A5ACC4]">
                      {product.description}
                    </p>

                    {product.variants.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {product.variants.slice(0, 3).map((v, i) => (
                          <span
                            key={i}
                            className="rounded-sm border border-[#2B334A] bg-[#181E2E] px-2 py-0.5 text-[11px] text-[#E6E8F0]/85"
                          >
                            {v.name}
                          </span>
                        ))}
                        {product.variants.length > 3 && (
                          <span className="rounded-sm border border-[#2B334A] bg-[#181E2E] px-2 py-0.5 text-[11px] text-[#A5ACC4]">
                            +{product.variants.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#2B334A] pt-4">
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-[#A5ACC4]">
                          Giá tham khảo
                        </span>
                        <span className="font-mono text-sm font-semibold tabular-nums text-[#D8B49A]">
                          {product.priceText}
                        </span>
                      </div>

                      <a
                        href={ctaHref}
                        target="_blank"
                        rel="noopener"
                        onClick={() => trackContact(ref)}
                        className="btn-volt inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold sm:text-sm"
                      >
                        <MessengerIcon className="h-4 w-4" />
                        <span>{product.ctaLabel || "Nhắn tư vấn"}</span>
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {visibleProducts.length === 0 && (
          <div className="mt-8 rounded-xl border border-[#2B334A] bg-[#131826] p-10 text-center text-[#A5ACC4]">
            Chưa có sản phẩm trong danh mục này.
          </div>
        )}
      </div>

      {lightbox && (
        <Lightbox
          images={lightbox.images}
          index={lightbox.index}
          onClose={() => setLightbox(null)}
          onChange={(index) => setLightbox({ ...lightbox, index })}
        />
      )}
    </section>
  );
}
