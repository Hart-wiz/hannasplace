"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Printer, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Switch } from "@/components/ui/primitives";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/constants";

interface OrderStatusPanelProps {
  orderId: string;
  initialStatus: OrderStatus;
  initialTracking: string | null;
}

export function OrderStatusPanel({
  orderId,
  initialStatus,
  initialTracking,
}: OrderStatusPanelProps) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(initialStatus);
  const [tracking, setTracking] = useState(initialTracking || "");
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          tracking_number: tracking || null,
          notifyCustomer,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "Unable to update order.");
        return;
      }
      toast.success(
        notifyCustomer
          ? "Order updated and customer email notification dispatched!"
          : "Order status updated."
      );
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-xl border border-[#E7E0D6] bg-white p-4 sm:p-6 space-y-4 no-print"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="font-serif text-lg font-bold text-[#1C1917]">
          Fulfillment &amp; Dispatch Controls
        </h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full sm:w-auto"
          onClick={() => window.print()}
        >
          <Printer className="h-3.5 w-3.5" />
          Print Packing Slip
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="o-status">Order Status</Label>
          <select
            id="o-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="flex h-10 w-full rounded-md border border-[#DFD6C9] bg-white px-3 text-sm uppercase"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="o-track">Waybill / Tracking Number</Label>
          <Input
            id="o-track"
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
            placeholder="e.g. GIG-LAG-88412 or DHL-1234"
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <label className="flex items-center gap-2.5 text-sm text-[#1C1917] cursor-pointer">
          <Switch
            checked={notifyCustomer}
            onCheckedChange={setNotifyCustomer}
          />
          <span>Send Resend email update to customer</span>
        </label>

        <Button
          type="submit"
          variant="primary"
          className="w-full sm:w-auto"
          disabled={saving}
        >
          <Save className="h-4 w-4" />
          {saving ? "Updating..." : "Update Order Status"}
        </Button>
      </div>
    </form>
  );
}
