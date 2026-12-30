import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { CACHE_TAGS, getAdminProducts } from "@/lib/data/catalog";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { requireAdminSession } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

function escapeCsv(val: string | number | null | undefined): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET() {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const products = await getAdminProducts();
  const headers = [
    "sku",
    "title",
    "fabric_type",
    "origin",
    "width",
    "variant_name",
    "hex_color",
    "price_per_yard",
    "price_half_piece",
    "price_full_piece",
    "stock_yards",
    "low_stock_threshold",
  ];

  const rows = products.flatMap((p) =>
    p.variants.map((v) =>
      [
        v.sku,
        p.title,
        p.fabric_type,
        p.origin,
        p.width,
        v.name,
        v.hex_color,
        v.price_per_yard,
        v.price_half_piece ?? "",
        v.price_full_piece ?? "",
        v.stock_yards,
        v.low_stock_threshold,
      ]
        .map(escapeCsv)
        .join(",")
    )
  );

  const csv = [headers.join(","), ...rows].join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hannas-place-inventory-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin credentials are not configured." },
      { status: 503 }
    );
  }

  const text = await request.text();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return NextResponse.json(
      { error: "CSV must contain a header row and at least one data row." },
      { status: 400 }
    );
  }

  const header = lines[0]!.split(",").map((h) => h.trim().toLowerCase());
  let imported = 0;

  for (const line of lines.slice(1)) {
    const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    const row: Record<string, string> = {};
    header.forEach((h, i) => {
      row[h] = cols[i] ?? "";
    });

    const sku = row["sku"];
    const title = row["title"];
    if (!sku || !title) continue;

    // Update existing SKU stock/price if present, otherwise create product + variant
    const { data: existingVariant } = await admin
      .from("product_variants")
      .select("id")
      .eq("sku", sku)
      .maybeSingle();

    const priceYard = Number(row["price_per_yard"]) || 5000;
    const stockYards = Number(row["stock_yards"]) || 0;

    if (existingVariant) {
      await admin
        .from("product_variants")
        .update({
          price_per_yard: priceYard,
          price_half_piece: Number(row["price_half_piece"]) || null,
          price_full_piece: Number(row["price_full_piece"]) || null,
          stock_yards: stockYards,
          low_stock_threshold: Number(row["low_stock_threshold"]) || 12,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingVariant.id);
      imported++;
    } else {
      const slug = slugify(`${title}-${sku}`);
      const { data: prod } = await admin
        .from("products")
        .insert({
          title,
          slug,
          description: `${title} — curated authentic African fabric from Hanna's Place.`,
          fabric_type: row["fabric_type"] || "Ankara",
          origin: row["origin"] || "Nigeria",
          width: row["width"] || "45 inches (114 cm)",
        })
        .select("id")
        .single();

      if (prod) {
        await admin.from("product_variants").insert({
          product_id: prod.id,
          name: row["variant_name"] || "Standard",
          sku,
          hex_color: row["hex_color"] || "#B45309",
          price_per_yard: priceYard,
          price_half_piece: Number(row["price_half_piece"]) || null,
          price_full_piece: Number(row["price_full_piece"]) || null,
          stock_yards: stockYards,
          low_stock_threshold: Number(row["low_stock_threshold"]) || 12,
        });
        imported++;
      }
    }
  }

  revalidateTag(CACHE_TAGS.products, "max");
  return NextResponse.json({ imported });
}
