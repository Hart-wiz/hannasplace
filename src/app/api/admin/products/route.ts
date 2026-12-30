import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { CACHE_TAGS, getAdminProducts } from "@/lib/data/catalog";
import { getClientIp } from "@/lib/rate-limit";
import {
  createAdminSupabaseClient,
  writeAuditLog,
} from "@/lib/supabase/admin";
import { requireAdminSession } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { productUpsertSchema } from "@/lib/validations";

export async function GET() {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const products = await getAdminProducts();
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const parsed = productUpsertSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin credentials are not configured." },
      { status: 503 }
    );
  }

  const data = parsed.data;
  const slug = data.slug ? slugify(data.slug) : slugify(data.title);

  const { data: created, error } = await admin
    .from("products")
    .insert({
      title: data.title,
      slug,
      description: data.description,
      category_id: data.category_id || null,
      fabric_type: data.fabric_type,
      pattern: data.pattern || null,
      origin: data.origin,
      width: data.width,
      weight_gsm: data.weight_gsm || null,
      care_instructions: data.care_instructions || null,
      occasion_tags: data.occasion_tags,
      is_featured: data.is_featured,
      is_active: data.is_active,
    })
    .select("*")
    .single();

  if (error || !created) {
    return NextResponse.json(
      { error: error?.message || "Failed to create product" },
      { status: 400 }
    );
  }

  if (data.variants.length > 0) {
    const { error: varErr } = await admin.from("product_variants").insert(
      data.variants.map((v) => ({
        product_id: created.id,
        name: v.name,
        sku: v.sku,
        hex_color: v.hex_color,
        price_per_yard: v.price_per_yard,
        price_half_piece: v.price_half_piece ?? null,
        price_full_piece: v.price_full_piece ?? null,
        price_bundle: v.price_bundle ?? null,
        wholesale_min_yards: v.wholesale_min_yards,
        wholesale_discount_pct: v.wholesale_discount_pct,
        stock_yards: v.stock_yards,
        low_stock_threshold: v.low_stock_threshold,
        is_active: v.is_active,
      }))
    );
    if (varErr) {
      return NextResponse.json({ error: varErr.message }, { status: 400 });
    }
  }

  if (data.images.length > 0) {
    await admin.from("product_images").insert(
      data.images.map((img, idx) => ({
        product_id: created.id,
        cloudinary_public_id: img.cloudinary_public_id,
        url: img.url,
        alt_text: img.alt_text || data.title,
        sort_order: img.sort_order ?? idx,
      }))
    );
  }

  await writeAuditLog({
    actorId: session.userId,
    actorEmail: session.email,
    action: "product.create",
    resourceType: "products",
    resourceId: created.id as string,
    metadata: { title: data.title, slug },
    ipAddress: getClientIp(request),
  });

  revalidateTag(CACHE_TAGS.products, "max");
  return NextResponse.json({ product: created }, { status: 201 });
}
