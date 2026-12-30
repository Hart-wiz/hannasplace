import type { Metadata } from "next";
import { CheckoutClient } from "@/components/storefront/checkout-client";
import { getStoreSettings } from "@/lib/data/settings";
import { getCurrentUserAndProfile } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description:
    "Complete your Hanna's Place textile order with Nigerian doorstep delivery or Lagos showroom pickup via Paystack.",
};

export default async function CheckoutPage() {
  const [{ profile }, storeSettings] = await Promise.all([
    getCurrentUserAndProfile(),
    getStoreSettings(),
  ]);

  return <CheckoutClient profile={profile} storeSettings={storeSettings} />;
}
