import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { CACHE_TAGS } from "@/lib/data/catalog";
import { getClientIp } from "@/lib/rate-limit";
import {
  createAdminSupabaseClient,
  writeAuditLog,
} from "@/lib/supabase/admin";
import { requireAdminSession } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { productUpsertSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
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

  const { error } = await admin
    .from("products")
    .update({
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
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // Upsert variants cleanly
  const incomingIds = data.variants.map((v) => v.id).filter(Boolean) as string[];
  if (incomingIds.length > 0) {
    await admin
      .from("product_variants")
      .delete()
      .eq("product_id", id)
      .not("id", "in", `(${incomingIds.join(",")})`);
  }

  for (const v of data.variants) {
    const payload = {
      product_id: id,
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
      updated_at: new Date().toISOString(),
    };
    if (v.id) {
      await admin.from("product_variants").update(payload).eq("id", v.id);
    } else {
      await admin.from("product_variants").insert(payload);
    }
  }

  // Replace images ordering
  await admin.from("product_images").delete().eq("product_id", id);
  if (data.images.length > 0) {
    await admin.from("product_images").insert(
      data.images.map((img, idx) => ({
        product_id: id,
        cloudinary_public_id: img.cloudinary_public_id,
        url: img.url,
        alt_text: img.alt_text || data.title,
        sort_order: idx,
      }))
    );
  }

  await writeAuditLog({
    actorId: session.userId,
    actorEmail: session.email,
    action: "product.update",
    resourceType: "products",
    resourceId: id,
    metadata: { title: data.title },
    ipAddress: getClientIp(request),
  });

  revalidateTag(CACHE_TAGS.products, "max");
  return NextResponse.json({ updated: true, id });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin credentials are not configured." },
      { status: 503 }
    );
  }

  const { error } = await admin.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await writeAuditLog({
    actorId: session.userId,
    actorEmail: session.email,
    action: "product.delete",
    resourceType: "products",
    resourceId: id,
    ipAddress: getClientIp(request),
  });

  revalidateTag(CACHE_TAGS.products, "max");
  return NextResponse.json({ deleted: true });
}
