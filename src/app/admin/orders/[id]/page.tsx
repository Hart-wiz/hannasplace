import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { OrderStatusPanel } from "@/components/admin/order-status-panel";
import { Badge } from "@/components/ui/badge";
import { getOrderById } from "@/lib/data/orders";
import { getStoreSettings } from "@/lib/data/settings";
import { formatDateTime, formatNaira, getUnitLabel } from "@/lib/utils";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [order, storeSettings] = await Promise.all([
    getOrderById(id),
    getStoreSettings(),
  ]);

  if (!order) notFound();

  const totalYards = order.items.reduce((s, i) => s + i.total_yards, 0);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-2 no-print">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] hover:text-[#1C1917]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Orders
        </Link>
        {order.payment_verified_at && (
          <Badge variant="emerald" className="gap-1 text-[11px]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>
              Paystack Verified ({formatDateTime(order.payment_verified_at)})
            </span>
          </Badge>
        )}
      </div>

      <OrderStatusPanel
        orderId={order.id}
        initialStatus={order.status}
        initialTracking={order.tracking_number}
      />

      {/* Printable Packing Slip & Invoice */}
      <div className="rounded-xl border border-[#E7E0D6] bg-white p-4 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-[#E7E0D6] pb-5">
          <div>
            <p className="font-serif text-xl sm:text-2xl font-bold text-[#1C1917]">
              {storeSettings.store_name} — Packing Slip &amp; Invoice
            </p>
            <p className="text-xs text-[#57534E] mt-1">
              {storeSettings.showroom_address}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="font-serif text-lg font-bold text-[#1C1917]">
              {order.order_number}
            </p>
            <p className="text-xs text-[#57534E]">
              {formatDateTime(order.created_at)}
            </p>
            <p className="text-xs font-mono text-[#57534E] mt-0.5 break-all">
              Ref: {order.payment_reference || "—"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#8C857B] mb-1">
              Customer
            </p>
            <p className="font-semibold text-[#1C1917]">{order.customer_name}</p>
            <p className="text-[#57534E] break-all">{order.customer_email}</p>
            <p className="text-[#57534E]">{order.customer_phone}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[#8C857B] mb-1">
              Ship To ({order.delivery_method})
            </p>
            {order.delivery_method === "pickup" ? (
              <p className="text-[#57534E]">Lagos Showroom Pickup</p>
            ) : (
              <p className="text-[#57534E]">
                {order.delivery_address.street}, {order.delivery_address.city},{" "}
                {order.delivery_address.lga}, {order.delivery_address.state}
              </p>
            )}
            {order.notes && (
              <p className="text-xs text-[#B45309] mt-2">
                <strong>Cutting Note:</strong> {order.notes}
              </p>
            )}
          </div>
        </div>

        {/* Mobile Items List (hidden on print & sm+) */}
        <div className="space-y-3 sm:hidden no-print">
          <p className="text-xs uppercase tracking-wider text-[#57534E] font-semibold border-b border-[#E7E0D6] pb-2">
            Fabrics to Cut &amp; Pack
          </p>
          {order.items.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-[#E7E0D6] bg-[#FAF8F5]/60 p-3 space-y-1.5"
            >
              <p className="font-semibold text-sm text-[#1C1917]">
                {item.product_title}
              </p>
              <p className="text-xs text-[#57534E]">
                {item.variant_name} · SKU: {item.sku}
              </p>
              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-[#57534E]">
                  {getUnitLabel(item.selling_unit)} × {item.quantity}
                </span>
                <span className="font-bold text-[#1E3A5F]">
                  {item.total_yards} yards
                </span>
              </div>
              <p className="text-right font-bold text-sm text-[#1C1917]">
                {formatNaira(item.line_total)}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & Print Items Table */}
        <div className="hidden sm:block print:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-y border-[#E7E0D6] text-left text-xs uppercase text-[#57534E]">
                <th className="py-3">Fabric &amp; SKU</th>
                <th className="py-3">Unit × Qty</th>
                <th className="py-3 text-right">Cut Length</th>
                <th className="py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EDE4]">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-[#1C1917]">
                      {item.product_title}
                    </p>
                    <p className="text-xs text-[#57534E]">
                      {item.variant_name} · SKU: {item.sku}
                    </p>
                  </td>
                  <td className="py-3 pr-4 text-[#57534E]">
                    {getUnitLabel(item.selling_unit)} × {item.quantity}
                  </td>
                  <td className="py-3 pr-4 text-right font-bold text-[#1E3A5F]">
                    {item.total_yards} yards
                  </td>
                  <td className="py-3 text-right font-semibold">
                    {formatNaira(item.line_total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end pt-4 border-t border-[#E7E0D6] gap-4">
          <p className="text-xs text-[#57534E]">
            Total Yardage to Cut &amp; Pack: <strong>{totalYards} yards</strong>
          </p>
          <div className="w-full sm:w-64 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#57534E]">
              <span>Subtotal</span>
              <span>{formatNaira(order.subtotal)}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-[#0F766E]">
                <span>Discount</span>
                <span>-{formatNaira(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#57534E]">
              <span>Shipping</span>
              <span>{formatNaira(order.shipping_fee)}</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t border-[#1C1917]">
              <span>Total Paid</span>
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
