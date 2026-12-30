"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Package,
  Printer,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { OrderWithItems, StoreSettings } from "@/lib/supabase/types";
import {
  formatDateTime,
  formatNaira,
  getUnitLabel,
} from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";

interface OrderConfirmationClientProps {
  order: OrderWithItems;
  storeSettings: StoreSettings;
  paymentRefFromQuery?: string;
}

const PROGRESS_STEPS = [
  { key: "pending", label: "Order Placed", icon: Clock },
  { key: "paid", label: "Payment Verified", icon: ShieldCheck },
  { key: "processing", label: "Cutting & Packing", icon: Package },
  { key: "shipped", label: "In Transit", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
] as const;

export function OrderConfirmationClient({
  order: initialOrder,
  storeSettings,
  paymentRefFromQuery,
}: OrderConfirmationClientProps) {
  const clearCart = useCartStore((s) => s.clearCart);
  const [order, setOrder] = useState(initialOrder);
  const [verifying, setVerifying] = useState(
    Boolean(paymentRefFromQuery && initialOrder.status === "pending")
  );

  useEffect(() => {
    if (!paymentRefFromQuery || order.status !== "pending") return;

    let cancelled = false;
    async function verify() {
      try {
        const res = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: paymentRefFromQuery }),
        });
        const data = (await res.json()) as { success?: boolean; message?: string };
        if (!cancelled && res.ok && data.success) {
          setOrder((prev) => ({
            ...prev,
            status: "paid",
            payment_verified_at: new Date().toISOString(),
          }));
          clearCart();
          toast.success("Paystack payment verified! Your wrappers are confirmed.");
        }
      } catch {
        // Webhook will also finalize order
      } finally {
        if (!cancelled) setVerifying(false);
      }
    }

    verify();
    return () => {
      cancelled = true;
    };
  }, [paymentRefFromQuery, order.status, clearCart]);

  const currentStepIdx = PROGRESS_STEPS.findIndex(
    (s) => s.key === order.status
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Action Bar (hidden on print) */}
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#0F766E] font-semibold">
            {verifying ? "Verifying Paystack Payment..." : "Order Confirmation & Receipt"}
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#1C1917] mt-1">
            Order {order.order_number}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print Receipt
          </Button>
          <Button asChild variant="primary">
            <Link href="/shop">Continue Shopping</Link>
          </Button>
        </div>
      </div>

      {/* Live Status Stepper */}
      <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 no-print">
        {verifying ? (
          <div className="flex items-center gap-3 text-sm text-[#B45309]">
            <Loader2 className="h-5 w-5 animate-spin" />
            Confirming your transaction directly with Paystack...
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {PROGRESS_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const done = currentStepIdx >= idx;
              return (
                <div
                  key={step.key}
                  className={`flex flex-col items-center text-center gap-1.5 ${
                    done ? "text-[#0F766E]" : "text-[#A8A29E]"
                  }`}
                >
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center border ${
                      done
                        ? "bg-[#0F766E] text-white border-[#0F766E]"
                        : "bg-[#FAF8F5] border-[#E7E0D6]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold">{step.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Printable Invoice Card */}
      <div className="rounded-xl border border-[#E7E0D6] bg-white p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-[#E7E0D6] pb-6">
          <div>
            <p className="font-serif text-2xl font-bold text-[#1C1917]">
              {storeSettings.store_name}
            </p>
            <p className="text-xs text-[#57534E] mt-1">
              {storeSettings.showroom_address}
            </p>
            <p className="text-xs text-[#57534E]">
              {storeSettings.contact_email} · {storeSettings.support_phone}
            </p>
          </div>
          <div className="sm:text-right space-y-1">
            <Badge
              variant={
                ["paid", "processing", "shipped", "delivered"].includes(
                  order.status
                )
                  ? "emerald"
                  : "warning"
              }
              className="uppercase"
            >
              {order.status}
            </Badge>
            <p className="text-xs text-[#57534E]">
              Invoice #: <strong>{order.order_number}</strong>
            </p>
            <p className="text-xs text-[#57534E]">
              Date: {formatDateTime(order.created_at)}
            </p>
            {order.payment_reference && (
              <p className="text-xs text-[#57534E]">
                Paystack Ref: {order.payment_reference}
              </p>
            )}
          </div>
        </div>

        {/* Customer & Delivery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#8C857B] mb-1">
              Billed To
            </p>
            <p className="font-semibold text-[#1C1917]">{order.customer_name}</p>
            <p className="text-[#57534E]">{order.customer_email}</p>
            <p className="text-[#57534E]">{order.customer_phone}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[#8C857B] mb-1">
              Delivery Details ({order.delivery_method})
            </p>
            {order.delivery_method === "pickup" ? (
              <p className="text-[#57534E]">
                Showroom Pickup — {storeSettings.showroom_address}
              </p>
            ) : (
              <p className="text-[#57534E]">
                {order.delivery_address.street}, {order.delivery_address.city},{" "}
                {order.delivery_address.lga}, {order.delivery_address.state}
              </p>
            )}
            {order.tracking_number && (
              <p className="text-xs font-semibold text-[#1E3A5F] mt-1">
                Tracking Waybill: {order.tracking_number}
              </p>
            )}
          </div>
        </div>

        {/* Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-y border-[#E7E0D6] text-left text-xs uppercase tracking-wider text-[#57534E]">
                <th className="py-3">Fabric</th>
                <th className="py-3">Cut &amp; Qty</th>
                <th className="py-3 text-right">Total Yards</th>
                <th className="py-3 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EDE4]">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3.5">
                    <p className="font-semibold text-[#1C1917]">
                      {item.product_title}
                    </p>
                    <p className="text-xs text-[#57534E]">
                      {item.variant_name} · SKU: {item.sku}
                    </p>
                  </td>
                  <td className="py-3.5 text-[#57534E]">
                    {getUnitLabel(item.selling_unit)} × {item.quantity}
                  </td>
                  <td className="py-3.5 text-right font-medium">
                    {item.total_yards} yds
                  </td>
                  <td className="py-3.5 text-right font-semibold text-[#1C1917]">
                    {formatNaira(item.line_total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Financial Summary */}
        <div className="flex justify-end pt-4 border-t border-[#E7E0D6]">
          <div className="w-full sm:w-72 space-y-2 text-sm">
            <div className="flex justify-between text-[#57534E]">
              <span>Subtotal</span>
              <span>{formatNaira(order.subtotal)}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-[#0F766E]">
                <span>Discount ({order.coupon_code})</span>
                <span>-{formatNaira(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#57534E]">
              <span>Shipping</span>
              <span>
                {order.shipping_fee === 0
                  ? "FREE"
                  : formatNaira(order.shipping_fee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#1C1917] pt-2 border-t border-[#1C1917]">
              <span>Total</span>
              <span className="text-[#B45309]">
                {formatNaira(order.total_amount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
