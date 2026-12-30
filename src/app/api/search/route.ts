import { NextResponse } from "next/server";
import { getFilteredProducts } from "@/lib/data/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();

  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const products = await getFilteredProducts({ search: q });
  const results = products.slice(0, 6).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    fabricType: p.fabric_type,
    category: p.category?.name ?? "",
    pricePerYard: p.variants[0]?.price_per_yard ?? 0,
    imageUrl: p.images[0]?.url ?? "/images/fabrics/ankara-royal.svg",
  }));

  return NextResponse.json({ results });
}
