import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { defaultContent } from "@/content/default";
import {
  categorySchema,
  productSchema,
  siteContentSchema,
  toSlug,
  type Category,
  type Product,
  type SiteContent,
} from "./schema";
import { isSupabaseConfigured } from "./supabase/env";

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function deepMerge<T>(base: T, patch: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(patch)) {
    return (patch !== undefined ? patch : base) as T;
  }
  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(base)) {
    if (key in patch) {
      result[key] = deepMerge(base[key], patch[key]);
    }
  }
  return result as T;
}

interface DbCategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  spec_templates: unknown;
  is_active: boolean | null;
}

interface DbProductRow {
  id: string;
  slug: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price_text: string | null;
  badge: string | null;
  images: unknown;
  specs: unknown;
  variants: unknown;
  custom_fields: unknown;
  cta_label: string | null;
  status: string | null;
  featured: boolean | null;
}

function mapCategoryRow(row: DbCategoryRow): Category | null {
  const parsed = categorySchema.safeParse({
    id: row.id,
    slug: row.slug || toSlug(row.name) || row.id,
    name: row.name,
    description: row.description ?? "",
    specTemplates: Array.isArray(row.spec_templates) ? row.spec_templates : [],
    isActive: row.is_active ?? true,
  });
  return parsed.success ? parsed.data : null;
}

function mapProductRow(row: DbProductRow, fallbackCategoryId: string): Product | null {
  const parsed = productSchema.safeParse({
    id: row.id,
    slug: row.slug || toSlug(row.name) || row.id,
    categoryId: row.category_id || fallbackCategoryId,
    name: row.name,
    description: row.description ?? "",
    priceText: row.price_text || "Inbox báo giá",
    badge: row.badge ?? "",
    images: Array.isArray(row.images) ? row.images : [],
    specs: Array.isArray(row.specs) ? row.specs : [],
    variants: Array.isArray(row.variants) ? row.variants : [],
    customFields: isPlainObject(row.custom_fields) ? row.custom_fields : {},
    ctaLabel: row.cta_label ?? "",
    status: row.status ?? "active",
    featured: row.featured ?? false,
  });
  return parsed.success ? parsed.data : null;
}

export async function getContent(): Promise<SiteContent> {
  if (!isSupabaseConfigured()) {
    return defaultContent;
  }

  try {
    const supabase = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const [siteRes, catRes, prodRes] = await Promise.all([
      supabase.from("site_content").select("data").eq("id", 1).maybeSingle(),
      supabase
        .from("categories")
        .select("id, slug, name, description, spec_templates, is_active")
        .order("sort_order", { ascending: true }),
      supabase
        .from("products")
        .select(
          "id, slug, category_id, name, description, price_text, badge, images, specs, variants, custom_fields, cta_label, status, featured"
        )
        .order("sort_order", { ascending: true }),
    ]);

    const baseMerged =
      !siteRes.error && siteRes.data?.data
        ? deepMerge(defaultContent, siteRes.data.data)
        : defaultContent;

    const parsedBase = siteContentSchema.safeParse(baseMerged);
    const content: SiteContent = parsedBase.success ? parsedBase.data : defaultContent;

    // Ưu tiên dữ liệu từ bảng chuẩn hoá categories & products nếu đã có dòng
    if (!catRes.error && Array.isArray(catRes.data) && catRes.data.length > 0) {
      const mappedCats = (catRes.data as DbCategoryRow[])
        .map(mapCategoryRow)
        .filter((c): c is Category => c !== null);
      if (mappedCats.length > 0) {
        content.categories = mappedCats;
      }
    }

    if (!prodRes.error && Array.isArray(prodRes.data) && prodRes.data.length > 0) {
      const fallbackCat = content.categories[0]?.id ?? "route-3d";
      const mappedProds = (prodRes.data as DbProductRow[])
        .map((r) => mapProductRow(r, fallbackCat))
        .filter((p): p is Product => p !== null);
      if (mappedProds.length > 0) {
        content.products = mappedProds;
      }
    }

    return content;
  } catch {
    return defaultContent;
  }
}

export async function getProductBySlug(slug: string): Promise<{
  content: SiteContent;
  product: Product | null;
  category: Category | null;
}> {
  const content = await getContent();
  const product =
    content.products.find(
      (p) => (p.slug || p.id) === slug || p.id === slug
    ) ?? null;
  const category = product
    ? content.categories.find((c) => c.id === product.categoryId) ?? null
    : null;
  return { content, product, category };
}
