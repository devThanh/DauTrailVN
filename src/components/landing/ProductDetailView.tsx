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
    <div className="min-h-screen bg-[#0E121D] pb-24 pt-10 text-[#E6E8F0]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center gap-2 font-mono text-xs text-[#A5ACC4]">
          <Link
            href="/#san-pham"
            className="inline-flex items-center gap-1.5 text-[#E6E8F0] transition hover:text-[#E07A5F]"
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
          <span className="text-[#D8B49A]">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#2B334A] bg-[#131826]"
              aria-label="Phóng to ảnh sản phẩm"
            >
              <img
                src={images[selectedImg] || images[0]}
                alt={product.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-md border border-[#2B334A] bg-[#0E121D]/85 text-[#E6E8F0]">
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
                    className={`overflow-hidden rounded-md border transition ${
                      selectedImg === idx
                        ? "border-[#E07A5F] ring-1 ring-[#E07A5F]"
                        : "border-[#2B334A] opacity-70 hover:opacity-100"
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

          <div className="flex flex-col lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              {category && (
                <span className="rounded-sm border border-[#2B334A] bg-[#181E2E] px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#D8B49A]">
                  {category.name}
                </span>
              )}
              {product.status === "out_of_stock" ? (
                <span className="rounded-sm border border-[#2B334A] bg-[#181E2E] px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#A5ACC4]">
                  Tạm hết hàng
                </span>
              ) : (
                product.badge && (
                  <span className="rounded-sm border border-[#E07A5F]/40 bg-[#E07A5F]/10 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#E07A5F]">
                    {product.badge}
                  </span>
                )
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-[#E6E8F0] sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 font-mono text-2xl font-semibold tabular-nums text-[#D8B49A]">
              {displayPrice}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#A5ACC4] sm:text-base">
              {product.description}
            </p>

            {product.variants.length > 0 && (
              <div className="mt-6">
                <div className="font-mono text-xs font-medium uppercase tracking-wider text-[#A5ACC4]">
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
                        className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                          active
                            ? "border-[#E07A5F] bg-[#E07A5F]/15 text-[#E07A5F]"
                            : "border-[#2B334A] bg-[#181E2E] text-[#E6E8F0]/85 hover:border-[#7D85A1]"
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

            <div className="mt-7">
              <a
                href={ctaHref}
                target="_blank"
                rel="noopener"
                onClick={() => trackContact(ref)}
                className="btn-volt flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-base font-semibold"
              >
                <MessengerIcon className="h-5 w-5" />
                <span>{product.ctaLabel || "Nhắn Messenger đặt làm mẫu này"}</span>
              </a>
              <p className="mt-3 flex items-center justify-center gap-2 text-xs text-[#A5ACC4]">
                <ShieldCheck className="h-4 w-4 text-[#D8B49A]" />
                <span>Dựng mẫu 3D xem trước miễn phí • Giao hàng toàn quốc</span>
              </p>
            </div>

            {product.specs.length > 0 && (
              <div className="mt-8 rounded-xl border border-[#2B334A] bg-[#131826] p-5">
                <h2 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#D8B49A]">
                  Thông số chi tiết
                </h2>
                <dl className="mt-3 divide-y divide-[#2B334A]">
                  {product.specs.map((spec, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col justify-between gap-1 py-2.5 text-sm sm:flex-row sm:items-center"
                    >
                      <dt className="text-[#A5ACC4]">{spec.label}</dt>
                      <dd className="font-medium text-[#E6E8F0] sm:text-right">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20 border-t border-[#2B334A] pt-12">
            <h2 className="font-display text-2xl font-bold text-[#E6E8F0] sm:text-3xl">
              Mẫu khác có thể bạn thích
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/san-pham/${item.slug || item.id}`}
                  className="group overflow-hidden rounded-xl border border-[#2B334A] bg-[#131826] transition-colors hover:border-[#7D85A1]"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#0B0E17]">
                    <img
                      src={item.images[0] || "/images/route-model-hero.jpg"}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-[#E6E8F0] transition-colors group-hover:text-[#E07A5F]">
                      {item.name}
                    </h3>
                    <div className="mt-1 font-mono text-xs font-semibold text-[#D8B49A]">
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
