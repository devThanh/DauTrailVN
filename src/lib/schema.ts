import { z } from "zod";

export const statSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
});

export const seoSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  ogImage: z.string(),
});

export const settingsSchema = z.object({
  brandName: z.string().min(1),
  logoUrl: z.string(),
  faviconUrl: z.string().default(""),
  logoHeight: z.number().min(20).max(80).default(36),
  showBrandNameWithLogo: z.boolean().default(true),
  messengerUrl: z.string().url("Link Messenger không hợp lệ"),
  facebookUrl: z.string().url("Link Facebook không hợp lệ").or(z.literal("")),
  phone: z.string(),
  zalo: z.string(),
  address: z.string(),
  fbPixelId: z.string(),
  seo: seoSchema,
});

export const heroSchema = z.object({
  eyebrow: z.string(),
  title: z.string().min(1),
  highlight: z.string(),
  subtitle: z.string(),
  ctaLabel: z.string().min(1),
  secondaryCtaLabel: z.string(),
  routeName: z.string(),
  stats: z.array(statSchema),
});

export const categorySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1).default(""),
  name: z.string().min(1),
  description: z.string().default(""),
  /**
   * Danh sách tên thông số mặc định cho dòng sản phẩm này
   * (vd: ["Kích thước", "Chất liệu đế", "Tuỳ chọn LED"] hoặc ["Size áo", "Chất liệu vải"])
   */
  specTemplates: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
});

export const productSpecSchema = z.object({
  label: z.string().min(1),
  value: z.string().default(""),
});

export const productVariantSchema = z.object({
  name: z.string().min(1),
  priceText: z.string().default(""),
});

export const productStatusSchema = z.enum(["active", "draft", "out_of_stock"]);

export const productSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1).default(""),
  categoryId: z.string().min(1),
  name: z.string().min(1),
  description: z.string().default(""),
  priceText: z.string().min(1),
  badge: z.string().default(""),
  images: z.array(z.string()).default([]),
  /** Thông số kỹ thuật linh hoạt theo từng loại sản phẩm */
  specs: z.array(productSpecSchema).default([]),
  /** Các phiên bản / kích thước / tuỳ chọn (hiển thị dạng chip chọn) */
  variants: z.array(productVariantSchema).default([]),
  /** Nút CTA riêng cho sản phẩm (để trống sẽ dùng "Nhắn tư vấn") */
  ctaLabel: z.string().default(""),
  /** Trạng thái hiển thị: đang bán, bản nháp (ẩn), tạm hết */
  status: productStatusSchema.default("active"),
  featured: z.boolean().default(false),
  /** Metadata tự do để mở rộng tính năng tương lai mà không phá schema */
  customFields: z.record(z.string(), z.unknown()).default({}),
});

export const processStepSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
});

export const galleryItemSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  caption: z.string(),
});

export const testimonialSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  race: z.string(),
  quote: z.string().min(1),
  avatarUrl: z.string(),
});

export const faqItemSchema = z.object({
  id: z.string().min(1),
  q: z.string().min(1),
  a: z.string().min(1),
});

export const finalCtaSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string(),
  ctaLabel: z.string().min(1),
});

export const siteContentSchema = z.object({
  settings: settingsSchema,
  hero: heroSchema,
  marquee: z.array(z.string()),
  categories: z.array(categorySchema),
  products: z.array(productSchema),
  process: z.array(processStepSchema),
  gallery: z.array(galleryItemSchema),
  testimonials: z.array(testimonialSchema),
  faq: z.array(faqItemSchema),
  finalCta: finalCtaSchema,
});

export type SiteContent = z.infer<typeof siteContentSchema>;
export type Product = z.infer<typeof productSchema>;
export type ProductSpec = z.infer<typeof productSpecSchema>;
export type ProductVariant = z.infer<typeof productVariantSchema>;
export type ProductStatus = z.infer<typeof productStatusSchema>;
export type Category = z.infer<typeof categorySchema>;
export type GalleryItem = z.infer<typeof galleryItemSchema>;
export type Testimonial = z.infer<typeof testimonialSchema>;
export type FaqItem = z.infer<typeof faqItemSchema>;
export type ProcessStep = z.infer<typeof processStepSchema>;

export function toSlug(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
