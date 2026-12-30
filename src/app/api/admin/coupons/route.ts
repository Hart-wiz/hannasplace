import { NextResponse } from "next/server";
import { DEMO_COUPONS } from "@/lib/data/demo-data";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { requireAdminSession } from "@/lib/supabase/server";
import { couponSchema } from "@/lib/validations";

export async function GET() {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin) return NextResponse.json({ coupons: DEMO_COUPONS });

  const { data } = await admin
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  return NextResponse.json({ coupons: data ?? [] });
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const parsed = couponSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid coupon details", details: parsed.error.flatten() },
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

  const { data, error } = await admin
    .from("coupons")
    .insert({
      ...parsed.data,
      expires_at: parsed.data.expires_at || null,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ coupon: data }, { status: 201 });
}
