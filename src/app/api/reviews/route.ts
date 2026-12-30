import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { CACHE_TAGS } from "@/lib/data/catalog";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCurrentUserAndProfile } from "@/lib/supabase/server";
import { reviewCreateSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`review:${ip}`, 6, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Please wait before submitting another review." }, { status: 429 });
  }

  const parsed = reviewCreateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please complete your review fields.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { user } = await getCurrentUserAndProfile();
  const admin = createAdminSupabaseClient();

  if (admin) {
    const { data, error } = await admin
      .from("reviews")
      .insert({
        product_id: parsed.data.productId,
        user_id: user?.id ?? null,
        author_name: parsed.data.authorName,
        rating: parsed.data.rating,
        title: parsed.data.title || null,
        comment: parsed.data.comment,
        is_verified_purchase: Boolean(user),
        is_approved: true,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Recalculate rating_avg & review_count
    const { data: allReviews } = await admin
      .from("reviews")
      .select("rating")
      .eq("product_id", parsed.data.productId)
      .eq("is_approved", true);

    if (allReviews && allReviews.length > 0) {
      const avg =
        allReviews.reduce((s, r) => s + (r.rating as number), 0) /
        allReviews.length;
      await admin
        .from("products")
        .update({
          rating_avg: Number(avg.toFixed(2)),
          review_count: allReviews.length,
        })
        .eq("id", parsed.data.productId);
    }

    revalidateTag(CACHE_TAGS.products, "max");
    return NextResponse.json({ review: data }, { status: 201 });
  }

  return NextResponse.json(
    {
      review: {
        id: `demo-rev-${Date.now()}`,
        product_id: parsed.data.productId,
        user_id: null,
        author_name: parsed.data.authorName,
        rating: parsed.data.rating,
        title: parsed.data.title || null,
        comment: parsed.data.comment,
        is_verified_purchase: false,
        is_approved: true,
        created_at: new Date().toISOString(),
      },
    },
    { status: 201 }
  );
}
