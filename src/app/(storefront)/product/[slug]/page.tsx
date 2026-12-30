import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/storefront/product-detail-client";
import {
  getAllProducts,
  getProductBySlug,
  getProductReviews,
} from "@/lib/data/catalog";
import { getStoreSettings } from "@/lib/data/settings";
import { env } from "@/lib/env";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Fabric Not Found" };
  }

  const image = product.images[0]?.url || "/images/fabrics/ankara-royal.svg";
  const lowestPrice = product.variants[0]?.price_per_yard ?? 0;

  return {
    title: product.title,
    description: `${product.description.slice(0, 155)} — From ₦${lowestPrice.toLocaleString()}/yard at Hanna's Place.`,
    openGraph: {
      title: `${product.title} | Hanna's Place`,
      description: product.description.slice(0, 160),
      images: [{ url: image, alt: product.title }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [allProducts, reviews, storeSettings] = await Promise.all([
    getAllProducts(),
    getProductReviews(product.id),
    getStoreSettings(),
  ]);

  const related = allProducts
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aSame = a.category_id === product.category_id ? 1 : 0;
      const bSame = b.category_id === product.category_id ? 1 : 0;
      return bSame - aSame;
    })
    .slice(0, 4);

  const primaryVariant = product.variants[0];
  const totalStock = product.variants.reduce((s, v) => s + v.stock_yards, 0);

  // JSON-LD Product Structured Data for SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((i) =>
      i.url.startsWith("http") ? i.url : `${env.appUrl}${i.url}`
    ),
    sku: primaryVariant?.sku || product.slug,
    brand: {
      "@type": "Brand",
      name: "Hanna's Place",
    },
    material: product.fabric_type,
    offers: {
      "@type": "Offer",
      url: `${env.appUrl}/product/${product.slug}`,
      priceCurrency: "NGN",
      price: primaryVariant?.price_per_yard ?? 0,
      availability:
        totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Hanna's Place",
      },
    },
    ...(product.review_count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating_avg,
            reviewCount: product.review_count,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={product}
        relatedProducts={related}
        initialReviews={reviews}
        whatsappNumber={storeSettings.whatsapp_number}
      />
    </>
  );
}
