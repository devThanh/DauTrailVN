import type { Metadata } from "next";
import Script from "next/script";
import { getContent } from "@/lib/content";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { RaceMarquee } from "@/components/landing/RaceMarquee";
import { ProductShowcase } from "@/components/landing/ProductShowcase";
import { ProcessSection } from "@/components/landing/ProcessSection";
import { GallerySection } from "@/components/landing/GallerySection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { Footer } from "@/components/landing/Footer";
import { FloatingMessenger } from "@/components/landing/FloatingMessenger";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const { seo, brandName } = content.settings;

  return {
    title: seo.title || brandName,
    description: seo.description,
    icons: content.settings.faviconUrl
      ? { icon: content.settings.faviconUrl }
      : undefined,
    openGraph: {
      title: seo.title || brandName,
      description: seo.description,
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
      type: "website",
      locale: "vi_VN",
    },
  };
}

export default async function HomePage() {
  const content = await getContent();
  const pixelId = content.settings.fbPixelId?.trim();

  return (
    <main className="min-h-screen bg-[#0A0D0B] text-[#EDEFE8]">
      {pixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${pixelId.replace(/[^0-9]/g, "")}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      <Navbar settings={content.settings} />
      <HeroSection hero={content.hero} settings={content.settings} />
      <RaceMarquee items={content.marquee} />
      <ProductShowcase
        categories={content.categories}
        products={content.products}
        settings={content.settings}
      />
      <ProcessSection steps={content.process} />
      <GallerySection items={content.gallery} />
      <TestimonialsSection items={content.testimonials} />
      <FaqSection items={content.faq} />
      <FinalCtaSection finalCta={content.finalCta} settings={content.settings} />
      <Footer settings={content.settings} />
      <FloatingMessenger settings={content.settings} />
    </main>
  );
}
