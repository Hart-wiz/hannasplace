import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/storefront/shop-catalog-client";
import { getAllProducts, getCategories } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Shop African Wrappers, Ankara, Aso-Oke & Fine Fabrics",
  description:
    "Browse authentic Ankara, Aso-Oke, Intorica George, French Bridal Lace, Adire, Silk & Cotton by the yard, half-piece, or full 6-yard piece.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    occasion?: string;
    search?: string;
  }>;
}) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    getAllProducts(),
    getCategories(),
  ]);

  return (
    <ShopCatalogClient
      products={products}
      categories={categories}
      initialCategory={params.category || "all"}
      initialOccasion={params.occasion || "all"}
      initialSearch={params.search || ""}
    />
  );
}
