import { revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/data/catalog";
import {
  sendLowStockAlertEmail,
  sendOrderConfirmationEmail,
} from "@/lib/email";
import { verifyPaystackTransaction } from "@/lib/paystack";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { OrderItem, OrderWithItems } from "@/lib/supabase/types";
import { koboToNaira } from "@/lib/utils";

export interface FulfillmentResult {
  success: boolean;
  alreadyPaid?: boolean;
  orderId?: string;
  orderNumber?: string;
  message: string;
}

/**
 * Verifies a Paystack transaction directly with Paystack's API, confirms the
 * paid amount matches the stored order total, marks the order `paid`, atomically
 * decrements fabric yardage inventory, records the payment row, and dispatches
 * transactional emails (order confirmation + low-stock alerts).
 */
export async function finalizePaidOrder(
  reference: string
): Promise<FulfillmentResult> {
  const admin = createAdminSupabaseClient();
  if (!admin) {
    return {
      success: false,
      message: "Database service role is not configured.",
    };
  }

  const { data: orderData, error: orderError } = await admin
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("payment_reference", reference)
    .maybeSingle();

  if (orderError || !orderData) {
    return { success: false, message: "Order not found for payment reference." };
  }

  const order = orderData as unknown as OrderWithItems;

  // Idempotency guard: if already paid/fulfilled, do not decrement stock twice
  if (order.status !== "pending") {
    return {
      success: true,
      alreadyPaid: true,
      orderId: order.id,
      orderNumber: order.order_number,
      message: "Order payment was already verified.",
    };
  }

  // Server-side verification against Paystack API
  const verified = await verifyPaystackTransaction(reference);

  if (verified.status !== "success") {
    await admin.from("payments").upsert(
      {
        order_id: order.id,
        provider: "paystack",
        reference,
        amount: koboToNaira(verified.amount),
        currency: verified.currency || "NGN",
        status: verified.status,
        channel: verified.channel,
        raw_metadata: verified as unknown as Record<string, unknown>,
      },
      { onConflict: "reference" }
    );
    return {
      success: false,
      orderId: order.id,
      orderNumber: order.order_number,
      message: `Payment not completed (status: ${verified.status}).`,
    };
  }

  const paidNaira = koboToNaira(verified.amount);
  if (paidNaira < order.total_amount) {
    return {
      success: false,
      orderId: order.id,
      orderNumber: order.order_number,
      message: "Verified payment amount is lower than order total.",
    };
  }

  // Conditional status transition prevents concurrent webhook + redirect double-decrement
  const { data: transitioned } = await admin
    .from("orders")
    .update({
      status: "paid",
      payment_verified_at: verified.paid_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", order.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (!transitioned) {
    return {
      success: true,
      alreadyPaid: true,
      orderId: order.id,
      orderNumber: order.order_number,
      message: "Order already finalized.",
    };
  }

  // Record verified payment
  await admin.from("payments").upsert(
    {
      order_id: order.id,
      provider: "paystack",
      reference,
      amount: paidNaira,
      currency: verified.currency || "NGN",
      status: "success",
      channel: verified.channel,
      paid_at: verified.paid_at || new Date().toISOString(),
      raw_metadata: verified as unknown as Record<string, unknown>,
    },
    { onConflict: "reference" }
  );

  // Decrement inventory yardage & track low-stock alerts
  const lowStockAlerts: {
    productTitle: string;
    variantName: string;
    sku: string;
    stockYards: number;
    threshold: number;
  }[] = [];

  const items = (order.items ?? []) as OrderItem[];
  for (const item of items) {
    if (item.variant_id) {
      await admin.rpc("decrement_variant_stock", {
        p_variant_id: item.variant_id,
        p_yards: item.total_yards,
      });

      const { data: updatedVariant } = await admin
        .from("product_variants")
        .select("stock_yards, low_stock_threshold, name, sku")
        .eq("id", item.variant_id)
        .maybeSingle();

      if (
        updatedVariant &&
        updatedVariant.stock_yards <= updatedVariant.low_stock_threshold
      ) {
        lowStockAlerts.push({
          productTitle: item.product_title,
          variantName: updatedVariant.name as string,
          sku: updatedVariant.sku as string,
          stockYards: updatedVariant.stock_yards as number,
          threshold: updatedVariant.low_stock_threshold as number,
        });
      }
    }

    if (item.product_id) {
      const { data: prod } = await admin
        .from("products")
        .select("sales_count")
        .eq("id", item.product_id)
        .maybeSingle();
      if (prod) {
        await admin
          .from("products")
          .update({ sales_count: (prod.sales_count as number) + item.quantity })
          .eq("id", item.product_id);
      }
    }
  }

  // Increment coupon usage if applied
  if (order.coupon_code) {
    const { data: coupon } = await admin
      .from("coupons")
      .select("id, usage_count")
      .eq("code", order.coupon_code)
      .maybeSingle();
    if (coupon) {
      await admin
        .from("coupons")
        .update({ usage_count: (coupon.usage_count as number) + 1 })
        .eq("id", coupon.id);
    }
  }

  revalidateTag(CACHE_TAGS.products, "max");

  // Fire-and-forget transactional emails
  await Promise.allSettled([
    sendOrderConfirmationEmail({ ...order, status: "paid" }),
    sendLowStockAlertEmail(lowStockAlerts),
  ]);

  return {
    success: true,
    orderId: order.id,
    orderNumber: order.order_number,
    message: "Payment verified and order confirmed.",
  };
}
