import { NextResponse } from "next/server";
import { finalizePaidOrder } from "@/lib/order-fulfillment";
import { verifyPaystackWebhookSignature } from "@/lib/paystack";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

/**
 * Paystack Webhook Endpoint
 * Verifies `x-paystack-signature` via HMAC-SHA512 using the decrypted active
 * secret key stored in `payment_gateway_settings`.
 */
export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  const isValid = await verifyPaystackWebhookSignature(rawBody, signature);
  if (!isValid) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody) as {
      event?: string;
      data?: { reference?: string };
    };

    // Update last_webhook_at timestamp for admin observability
    const admin = createAdminSupabaseClient();
    if (admin) {
      await admin
        .from("payment_gateway_settings")
        .update({ last_webhook_at: new Date().toISOString() })
        .eq("provider", "paystack");
    }

    if (payload.event === "charge.success" && payload.data?.reference) {
      await finalizePaidOrder(payload.data.reference);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[Paystack Webhook Error]:", err);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
