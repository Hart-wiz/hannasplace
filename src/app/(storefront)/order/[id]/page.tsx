import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderConfirmationClient } from "@/components/storefront/order-confirmation-client";
import { getOrderById } from "@/lib/data/orders";
import { getStoreSettings } from "@/lib/data/settings";

export const metadata: Metadata = {
  title: "Order Confirmation & Invoice",
};

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const [order, storeSettings] = await Promise.all([
    getOrderById(id),
    getStoreSettings(),
  ]);

  if (!order) notFound();

  return (
    <OrderConfirmationClient
      order={order}
      storeSettings={storeSettings}
      paymentRefFromQuery={query.reference || query.trxref}
    />
  );
}
