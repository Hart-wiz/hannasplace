import { NextResponse } from "next/server";
import { getShippingQuote } from "@/lib/constants";
import { getAllProducts, validateCouponCode } from "@/lib/data/catalog";
import { getStoreSettings } from "@/lib/data/settings";
import { env, isSupabaseAdminConfigured } from "@/lib/env";
import { initializePaystackTransaction } from "@/lib/paystack";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCurrentUserAndProfile } from "@/lib/supabase/server";
import {
  calculateLineTotal,
  generateOrderNumber,
  getUnitYards,
} from "@/lib/utils";
import { checkoutInitializeSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`checkout:${ip}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  try {
    const rawBody = await request.json();
    const parsed = checkoutInitializeSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid checkout information",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (
      input.deliveryMethod === "doorstep" &&
      (!input.deliveryAddress?.street ||
        !input.deliveryAddress?.city ||
        !input.deliveryAddress?.state)
    ) {
      return NextResponse.json(
        { error: "Please provide street, city, and state for doorstep delivery." },
        { status: 400 }
      );
    }

    // Recompute all prices & verify stock strictly on the server
    const catalog = await getAllProducts();
    let subtotal = 0;
    const preparedItems: {
      product_id: string;
      variant_id: string;
      product_title: string;
      variant_name: string;
      sku: string;
      selling_unit: typeof input.items[number]["sellingUnit"];
      yards_per_unit: number;
      quantity: number;
      total_yards: number;
      unit_price: number;
      line_total: number;
      image_url: string;
    }[] = [];

    for (const item of input.items) {
      const product = catalog.find((p) => p.id === item.productId);
      if (!product) {
        return NextResponse.json(
          { error: "One or more fabrics in your cart are no longer available." },
          { status: 400 }
        );
      }
      const variant = product.variants.find((v) => v.id === item.variantId);
      if (!variant) {
        return NextResponse.json(
          { error: `Selected colourway for ${product.title} is unavailable.` },
          { status: 400 }
        );
      }

      const calc = calculateLineTotal(variant, item.sellingUnit, item.quantity);
      if (variant.stock_yards < calc.totalYards) {
        return NextResponse.json(
          {
            error: `Only ${variant.stock_yards} yards left in stock for ${product.title} (${variant.name}).`,
          },
          { status: 409 }
        );
      }

      subtotal += calc.subtotal;
      preparedItems.push({
        product_id: product.id,
        variant_id: variant.id,
        product_title: product.title,
        variant_name: variant.name,
        sku: variant.sku,
        selling_unit: item.sellingUnit,
        yards_per_unit: getUnitYards(item.sellingUnit),
        quantity: item.quantity,
        total_yards: calc.totalYards,
        unit_price: calc.unitPrice,
        line_total: calc.subtotal,
        image_url: product.images[0]?.url ?? "/images/fabrics/ankara-royal.svg",
      });
    }

    // Coupon discount
    let discountAmount = 0;
    let appliedCoupon: string | null = null;
    if (input.couponCode) {
      const couponCheck = await validateCouponCode(input.couponCode, subtotal);
      if (!couponCheck.valid) {
        return NextResponse.json({ error: couponCheck.message }, { status: 400 });
      }
      discountAmount = couponCheck.discountAmount;
      appliedCoupon = couponCheck.coupon?.code ?? input.couponCode.toUpperCase();
    }

    const storeSettings = await getStoreSettings();
    const state = input.deliveryAddress?.state || "Lagos";
    const shipping = getShippingQuote(
      state,
      subtotal - discountAmount,
      input.deliveryMethod,
      storeSettings.free_shipping_threshold
    );

    const totalAmount = Math.max(0, subtotal - discountAmount + shipping.fee);
    const orderNumber = generateOrderNumber();
    const paymentReference = `HP_${orderNumber.replace(/-/g, "")}_${Date.now()}`;

    const { user } = await getCurrentUserAndProfile();

    // Persist pending order in Supabase if configured
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase & Paystack credentials are not yet configured in .env.local. See README.md to enable live checkout.",
          demoPreview: {
            orderNumber,
            subtotal,
            discountAmount,
            shippingFee: shipping.fee,
            totalAmount,
          },
        },
        { status: 503 }
      );
    }

    const admin = createAdminSupabaseClient()!;
    const { data: createdOrder, error: createError } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: user?.id ?? null,
        customer_name: input.customerName,
        customer_email: input.customerEmail,
        customer_phone: input.customerPhone,
        delivery_method: input.deliveryMethod,
        delivery_address: input.deliveryAddress ?? {},
        subtotal,
        discount_amount: discountAmount,
        shipping_fee: shipping.fee,
        total_amount: totalAmount,
        coupon_code: appliedCoupon,
        status: "pending",
        payment_reference: paymentReference,
        notes: input.notes || null,
      })
      .select("id, order_number")
      .single();

    if (createError || !createdOrder) {
      throw new Error(createError?.message || "Failed to create pending order");
    }

    const { error: itemsError } = await admin.from("order_items").insert(
      preparedItems.map((i) => ({
        ...i,
        order_id: createdOrder.id,
      }))
    );

    if (itemsError) {
      throw new Error(itemsError.message);
    }

    const callbackUrl = `${env.appUrl}/order/${createdOrder.id}?reference=${encodeURIComponent(paymentReference)}`;
    const paystack = await initializePaystackTransaction({
      email: input.customerEmail,
      amountNaira: totalAmount,
      reference: paymentReference,
      callbackUrl,
      metadata: {
        order_id: createdOrder.id,
        order_number: createdOrder.order_number,
        customer_name: input.customerName,
        customer_phone: input.customerPhone,
      },
    });

    return NextResponse.json({
      orderId: createdOrder.id,
      orderNumber: createdOrder.order_number,
      reference: paystack.reference,
      authorizationUrl: paystack.authorization_url,
      accessCode: paystack.access_code,
    });
  } catch (err) {
    console.error("[Checkout Initialize Error]:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to initialize checkout payment",
      },
      { status: 500 }
    );
  }
}
