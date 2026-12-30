import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createServerSupabaseClient,
  getCurrentUserAndProfile,
} from "@/lib/supabase/server";

const toggleSchema = z.object({
  productId: z.string().min(1),
});

export async function POST(request: Request) {
  const { user } = await getCurrentUserAndProfile();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to save fabrics to your wishlist." },
      { status: 401 }
    );
  }

  const parsed = toggleSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid productId" }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ saved: true });
  }

  const { data: existing } = await supabase
    .from("wishlist_items")
    .select("id")
    .eq("user_id", user.id)
    .eq("product_id", parsed.data.productId)
    .maybeSingle();

  if (existing) {
    await supabase.from("wishlist_items").delete().eq("id", existing.id);
    return NextResponse.json({ saved: false });
  }

  await supabase.from("wishlist_items").insert({
    user_id: user.id,
    product_id: parsed.data.productId,
  });

  return NextResponse.json({ saved: true });
}
