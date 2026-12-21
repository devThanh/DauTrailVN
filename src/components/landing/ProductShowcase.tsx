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

  // Ẩn sản phẩm bản nháp (draft) khỏi khách xem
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
    <section id="san-pham" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4FF3A]">
              Bộ sưu tập kỷ vật trail
            </p>
            <h2 className="mt-2 font-display text-4xl uppercase leading-[0.98] tracking-tight text-[#EDEFE8] sm:text-5xl lg:text-6xl">
              Mỗi cung đường — Một tác phẩm
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#8A958C] sm:text-base">
            Chọn mẫu bạn ưng ý để xem thông số chi tiết hoặc bấm nhắn Messenger. DautrailVN dựng mô phỏng 3D riêng theo đúng cự ly và tên giải của bạn.
          </p>
        </Reveal>

        {/* Category Filter Tabs */}
        <div className="mt-10 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
              activeCat === "all"
                ? "border-[#D4FF3A] bg-[#D4FF3A] text-[#0A0D0B]"
                : "border-[#1F2A22] bg-[#121813] text-[#8A958C] hover:border-[#D4FF3A]/40 hover:text-[#EDEFE8]"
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
                className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "border-[#D4FF3A] bg-[#D4FF3A] text-[#0A0D0B]"
                    : "border-[#1F2A22] bg-[#121813] text-[#8A958C] hover:border-[#D4FF3A]/40 hover:text-[#EDEFE8]"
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
              <Reveal key={product.id} delay={(idx % 3) * 0.06}>
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#1F2A22] bg-[#121813] transition duration-300 hover:border-[#D4FF3A]/40 hover:shadow-[0_20px_60px_-25px_rgba(212,255,58,0.18)]">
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
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A0D0B] text-left"
                    aria-label={`Xem ảnh ${product.name}`}
                  >
                    <img
                      src={primaryImg}
                      alt={product.name}
                      className={`h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105 ${
                        secondaryImg ? "group-hover:opacity-0" : ""
                      } ${isOutOfStock ? "opacity-60 grayscale-[35%]" : ""}`}
                    />
                    {secondaryImg && (
                      <img
                        src={secondaryImg}
                        alt={`${product.name} - góc 2`}
                        className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121813]/85 via-transparent to-transparent" />

                    <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
                      {isOutOfStock ? (
                        <span className="rounded-full border border-white/20 bg-black/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#8A958C] backdrop-blur-md">
                          Tạm hết hàng
                        </span>
                      ) : (
                        product.badge && (
                          <span className="rounded-full border border-[#FF6A2B]/40 bg-[#0A0D0B]/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#FF6A2B] backdrop-blur-md">
                            {product.badge}
                          </span>
                        )
                      )}
                    </div>

                    <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0A0D0B]/70 text-[#EDEFE8] opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                      <Expand className="h-4 w-4" />
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8A958C]">
                      <span>{getCategoryName(product.categoryId)}</span>
                      <Link
                        href={`/san-pham/${slug}`}
                        className="inline-flex items-center gap-1 text-[#EDEFE8]/70 transition hover:text-[#D4FF3A]"
                      >
                        <span>Chi tiết</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <Link href={`/san-pham/${slug}`} className="group/title mt-2 block">
                      <h3 className="text-lg font-bold leading-snug text-[#EDEFE8] transition group-hover/title:text-[#D4FF3A]">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#8A958C]">
                      {product.description}
                    </p>

                    {product.variants.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {product.variants.slice(0, 3).map((v, i) => (
                          <span
                            key={i}
                            className="rounded-lg border border-[#1F2A22] bg-[#0A0D0B] px-2.5 py-1 text-[11px] text-[#EDEFE8]/80"
                          >
                            {v.name}
                          </span>
                        ))}
                        {product.variants.length > 3 && (
                          <span className="rounded-lg border border-[#1F2A22] bg-[#0A0D0B] px-2 py-1 text-[11px] text-[#8A958C]">
                            +{product.variants.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#1F2A22] pt-4">
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-[#8A958C]">
                          Giá tham khảo
                        </span>
                        <span className="text-sm font-bold text-[#D4FF3A]">
                          {product.priceText}
                        </span>
                      </div>

                      <a
                        href={ctaHref}
                        target="_blank"
                        rel="noopener"
                        onClick={() => trackContact(ref)}
                        className="btn-volt inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold sm:text-sm"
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
          <div className="mt-8 rounded-2xl border border-[#1F2A22] bg-[#121813] p-10 text-center text-[#8A958C]">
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
