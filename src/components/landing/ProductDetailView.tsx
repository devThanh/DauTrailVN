"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Expand, ShieldCheck } from "lucide-react";
import { MessengerIcon } from "@/components/ui/MessengerIcon";
import { Lightbox } from "@/components/ui/Lightbox";
import { messengerLink, trackContact } from "@/lib/messenger";
import { toSlug, type Category, type Product, type SiteContent } from "@/lib/schema";

export function ProductDetailView({
  product,
  category,
  related,
  settings,
}: {
  product: Product;
  category: Category | null;
  related: Product[];
  settings: SiteContent["settings"];
}) {
  const images =
    product.images.length > 0 ? product.images : ["/images/route-model-hero.jpg"];
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const selectedVariant = product.variants[selectedVariantIdx];
  const displayPrice =
    (selectedVariant?.priceText && selectedVariant.priceText.trim()) ||
    product.priceText;

  const baseSlug = product.slug || product.id;
  const ref = selectedVariant
    ? `product_${baseSlug}_${toSlug(selectedVariant.name)}`
    : `product_${baseSlug}`;
  const ctaHref = messengerLink(settings.messengerUrl, ref);

  return (
    <div className="min-h-screen bg-[#0A0D0B] pb-24 pt-24 text-[#EDEFE8]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#8A958C]">
          <Link
            href="/#san-pham"
            className="inline-flex items-center gap-1.5 text-[#EDEFE8] transition hover:text-[#D4FF3A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Tất cả sản phẩm</span>
          </Link>
          {category && (
            <>
              <span>/</span>
              <span>{category.name}</span>
            </>
          )}
          <span>/</span>
          <span className="text-[#EDEFE8]/70">{product.name}</span>
        </div>

        {/* Main 2-column product showcase */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Gallery */}
          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#1F2A22] bg-[#121813]"
              aria-label="Phóng to ảnh sản phẩm"
            >
              <img
                src={images[selectedImg] || images[0]}
                alt={product.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/70 text-[#EDEFE8] backdrop-blur-md">
                <Expand className="h-4 w-4" />
              </span>
            </button>

            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImg(idx)}
                    className={`overflow-hidden rounded-xl border transition ${
                      selectedImg === idx
                        ? "border-[#D4FF3A] ring-2 ring-[#D4FF3A]/25"
                        : "border-[#1F2A22] opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={url}
                      alt={`${product.name} ảnh ${idx + 1}`}
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info, Variants, Specs, Messenger CTA */}
          <div className="flex flex-col lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              {category && (
                <span className="rounded-full border border-[#1F2A22] bg-[#121813] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#8A958C]">
                  {category.name}
                </span>
              )}
              {product.status === "out_of_stock" ? (
                <span className="rounded-full border border-white/20 bg-[#121813] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#8A958C]">
                  Tạm hết hàng
                </span>
              ) : (
                product.badge && (
                  <span className="rounded-full border border-[#FF6A2B]/40 bg-[#FF6A2B]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#FF6A2B]">
                    {product.badge}
                  </span>
                )
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl uppercase leading-[1.02] tracking-tight text-[#EDEFE8] sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 text-2xl font-bold text-[#D4FF3A]">
              {displayPrice}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#EDEFE8]/80 sm:text-base">
              {product.description}
            </p>

            {/* Variants / Options */}
            {product.variants.length > 0 && (
              <div className="mt-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8A958C]">
                  Chọn phiên bản / tuỳ chọn
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.variants.map((v, idx) => {
                    const active = idx === selectedVariantIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedVariantIdx(idx)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                          active
                            ? "border-[#D4FF3A] bg-[#D4FF3A]/12 text-[#D4FF3A]"
                            : "border-[#1F2A22] bg-[#121813] text-[#EDEFE8]/85 hover:border-[#D4FF3A]/40"
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                        <span>{v.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Primary Messenger CTA */}
            <div className="mt-7">
              <a
                href={ctaHref}
                target="_blank"
                rel="noopener"
                onClick={() => trackContact(ref)}
                className="btn-volt flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-base font-bold"
              >
                <MessengerIcon className="h-5 w-5" />
                <span>{product.ctaLabel || "Nhắn Messenger đặt làm mẫu này"}</span>
              </a>
              <p className="mt-3 flex items-center justify-center gap-2 text-xs text-[#8A958C]">
                <ShieldCheck className="h-4 w-4 text-[#D4FF3A]" />
                <span>Dựng mẫu 3D xem trước miễn phí • Giao hàng toàn quốc</span>
              </p>
            </div>

            {/* Dynamic Specs Table */}
            {product.specs.length > 0 && (
              <div className="mt-8 rounded-2xl border border-[#1F2A22] bg-[#121813] p-5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A958C]">
                  Thông số chi tiết
                </h2>
                <dl className="mt-3 divide-y divide-[#1F2A22]">
                  {product.specs.map((spec, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col justify-between gap-1 py-2.5 text-sm sm:flex-row sm:items-center"
                    >
                      <dt className="text-[#8A958C]">{spec.label}</dt>
                      <dd className="font-medium text-[#EDEFE8] sm:text-right">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-[#1F2A22] pt-12">
            <h2 className="font-display text-2xl uppercase text-[#EDEFE8] sm:text-3xl">
              Mẫu khác có thể bạn thích
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/san-pham/${item.slug || item.id}`}
                  className="group overflow-hidden rounded-2xl border border-[#1F2A22] bg-[#121813] transition hover:border-[#D4FF3A]/40"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#0A0D0B]">
                    <img
                      src={item.images[0] || "/images/route-model-hero.jpg"}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-[#EDEFE8] transition group-hover:text-[#D4FF3A]">
                      {item.name}
                    </h3>
                    <div className="mt-1 text-xs font-semibold text-[#D4FF3A]">
                      {item.priceText}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {lightboxOpen && (
        <Lightbox
          images={images.map((url) => ({ url, caption: product.name }))}
          index={selectedImg}
          onClose={() => setLightboxOpen(false)}
          onChange={setSelectedImg}
        />
      )}
    </div>
  );
}
