import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/content";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { FloatingMessenger } from "@/components/landing/FloatingMessenger";
import { ProductDetailView } from "@/components/landing/ProductDetailView";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { content, product } = await getProductBySlug(slug);

  if (!product || product.status === "draft") {
    return { title: `Không tìm thấy sản phẩm — ${content.settings.brandName}` };
  }

  return {
    title: `${product.name} — ${content.settings.brandName}`,
    description: product.description || content.settings.seo.description,
    openGraph: {
      title: `${product.name} — ${content.settings.brandName}`,
      description: product.description || content.settings.seo.description,
      images: product.images[0] ? [{ url: product.images[0] }] : undefined,
      type: "website",
      locale: "vi_VN",
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { content, product, category } = await getProductBySlug(slug);

  if (!product || product.status === "draft") {
    notFound();
  }

  const related = content.products
    .filter((p) => p.id !== product.id && p.status !== "draft")
    .sort((a, b) => Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId))
    .slice(0, 3);

  return (
    <main className="min-h-screen bg-[#0E121D] text-[#E6E8F0]">
      <Navbar settings={content.settings} />
      <ProductDetailView
        product={product}
        category={category}
        related={related}
        settings={content.settings}
      />
      <Footer settings={content.settings} />
      <FloatingMessenger settings={content.settings} />
    </main>
  );
}
