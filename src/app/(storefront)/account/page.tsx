import type { Metadata } from "next";
import Link from "next/link";
import { AccountClient } from "@/components/storefront/account-client";
import { Button } from "@/components/ui/button";
import { getAllProducts } from "@/lib/data/catalog";
import { DEMO_ORDERS } from "@/lib/data/demo-data";
import { isSupabaseConfigured } from "@/lib/env";
import {
  createServerSupabaseClient,
  getCurrentUserAndProfile,
} from "@/lib/supabase/server";
import type { OrderItem, OrderWithItems } from "@/lib/supabase/types";

export const metadata: Metadata = {
  title: "My Account",
};

export default async function AccountPage() {
  const { user, profile } = await getCurrentUserAndProfile();

  if (isSupabaseConfigured() && !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
          Hanna&apos;s Place Client Portal
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#1C1917]">
          Sign In to Your Account
        </h1>
        <p className="text-sm text-[#57534E]">
          Track your fabric deliveries, access saved Nigerian delivery
          addresses, and manage your curated wishlist.
        </p>
        <div className="flex gap-3 justify-center">
          <Button asChild variant="primary" size="lg">
            <Link href="/auth/login">Sign In</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/auth/register">Create Account</Link>
          </Button>
        </div>
      </div>
    );
  }

  let orders: OrderWithItems[] = [];
  let wishlistIds: string[] = [];

  const supabase = await createServerSupabaseClient();
  if (supabase && user) {
    const [{ data: orderData }, { data: wishData }] = await Promise.all([
      supabase
        .from("orders")
        .select("*, items:order_items(*)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("wishlist_items")
        .select("product_id")
        .eq("user_id", user.id),
    ]);

    orders = ((orderData as unknown as OrderWithItems[]) ?? []).map((o) => ({
      ...o,
      items: (o.items ?? []) as OrderItem[],
    }));
    wishlistIds = (wishData ?? []).map((w) => w.product_id as string);
  } else {
    orders = DEMO_ORDERS;
  }

  const allProducts = await getAllProducts();
  const wishlistProducts = allProducts.filter((p) =>
    wishlistIds.includes(p.id)
  );

  return (
    <AccountClient
      profile={profile}
      orders={orders}
      wishlistProducts={wishlistProducts}
    />
  );
}
