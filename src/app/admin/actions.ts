"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { siteContentSchema, toSlug, type SiteContent } from "@/lib/schema";
import { createClient } from "@/lib/supabase/server";
import { isEmailAllowedAdmin, isSupabaseConfigured } from "@/lib/supabase/env";

function ensureUniqueSlugs(data: SiteContent): SiteContent {
  const seenCatSlugs = new Set<string>();
  const categories = data.categories.map((c, idx) => {
    const base = toSlug(c.slug || c.name || c.id) || `danh-muc-${idx + 1}`;
    let slug = base;
    let n = 2;
    while (seenCatSlugs.has(slug)) {
      slug = `${base}-${n++}`;
    }
    seenCatSlugs.add(slug);
    return { ...c, slug };
  });

  const seenProdSlugs = new Set<string>();
  const products = data.products.map((p, idx) => {
    const base = toSlug(p.slug || p.name || p.id) || `san-pham-${idx + 1}`;
    let slug = base;
    let n = 2;
    while (seenProdSlugs.has(slug)) {
      slug = `${base}-${n++}`;
    }
    seenProdSlugs.add(slug);
    return { ...p, slug };
  });

  return { ...data, categories, products };
}

export async function saveContent(
  input: SiteContent
): Promise<{ ok: boolean; error?: string; updatedAt?: string }> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: "Supabase chưa được cấu hình. Vui lòng thiết lập biến môi trường trước.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." };
  }

  if (!isEmailAllowedAdmin(user.email)) {
    return {
      ok: false,
      error: `Tài khoản ${user.email} không nằm trong danh sách ADMIN_EMAILS được phép lưu.`,
    };
  }

  const parsed = siteContentSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      error: `Dữ liệu không hợp lệ (${firstIssue?.path.join(".")}): ${firstIssue?.message}`,
    };
  }

  const normalized = ensureUniqueSlugs(parsed.data);
  const updatedAt = new Date().toISOString();

  // 1. Lưu toàn bộ cấu hình CMS vào site_content (đồng thời làm bản dự phòng an toàn)
  const { error: siteError } = await supabase.from("site_content").upsert(
    {
      id: 1,
      data: normalized,
      updated_at: updatedAt,
    },
    { onConflict: "id" }
  );

  if (siteError) {
    return { ok: false, error: `Lỗi lưu Supabase: ${siteError.message}` };
  }

  // 2. Đồng bộ sang bảng chuẩn hoá categories & products (nếu đã chạy schema.sql mới)
  const catRows = normalized.categories.map((c, idx) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    spec_templates: c.specTemplates,
    is_active: c.isActive,
    sort_order: idx,
  }));

  const validCatIds = new Set(normalized.categories.map((c) => c.id));
  const prodRows = normalized.products.map((p, idx) => ({
    id: p.id,
    slug: p.slug,
    category_id: validCatIds.has(p.categoryId) ? p.categoryId : null,
    name: p.name,
    description: p.description,
    price_text: p.priceText,
    badge: p.badge,
    images: p.images,
    specs: p.specs,
    variants: p.variants,
    custom_fields: p.customFields,
    cta_label: p.ctaLabel,
    status: p.status,
    featured: p.featured,
    sort_order: idx,
  }));

  if (catRows.length > 0) {
    const { error: catUpsertErr } = await supabase
      .from("categories")
      .upsert(catRows, { onConflict: "id" });

    // Nếu bảng categories đã tồn tại thì đồng bộ tiếp products và dọn dòng đã xoá
    if (!catUpsertErr) {
      if (prodRows.length > 0) {
        await supabase.from("products").upsert(prodRows, { onConflict: "id" });
      }

      // Xoá các sản phẩm & danh mục đã bị gỡ khỏi CMS
      const { data: existingProds } = await supabase.from("products").select("id");
      if (existingProds) {
        const keepProdIds = new Set(prodRows.map((r) => r.id));
        const toDeleteProds = existingProds
          .map((r) => r.id as string)
          .filter((id) => !keepProdIds.has(id));
        if (toDeleteProds.length > 0) {
          await supabase.from("products").delete().in("id", toDeleteProds);
        }
      }

      const { data: existingCats } = await supabase.from("categories").select("id");
      if (existingCats) {
        const toDeleteCats = existingCats
          .map((r) => r.id as string)
          .filter((id) => !validCatIds.has(id));
        if (toDeleteCats.length > 0) {
          await supabase.from("categories").delete().in("id", toDeleteCats);
        }
      }
    }
  }

  revalidatePath("/", "layout");
  return { ok: true, updatedAt };
}

export async function signOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
