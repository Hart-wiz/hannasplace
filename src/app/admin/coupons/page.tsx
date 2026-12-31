import { CouponsManager } from "@/components/admin/coupons-manager";
import { DEMO_COUPONS } from "@/lib/data/demo-data";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Coupon } from "@/lib/supabase/types";

export default async function AdminCouponsPage() {
  let coupons: Coupon[] = DEMO_COUPONS;
  const admin = createAdminSupabaseClient();
  if (admin) {
    const { data } = await admin
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false });
    if (data && data.length > 0) {
      coupons = data as Coupon[];
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
          Promotions &amp; Discounts
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917]">
          Coupons Manager
        </h1>
      </div>
      <CouponsManager initialCoupons={coupons} />
    </div>
  );
}
