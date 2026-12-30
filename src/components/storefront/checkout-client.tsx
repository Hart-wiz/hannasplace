"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Lock, MapPin, ShieldCheck, Store, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import {
  getShippingQuote,
  NIGERIAN_STATES,
  SAMPLE_LGAS_BY_STATE,
} from "@/lib/constants";
import type { Profile, StoreSettings } from "@/lib/supabase/types";
import { calculateLineTotal, formatNaira, getUnitLabel } from "@/lib/utils";
import { getCartTotals, useCartStore } from "@/store/cart-store";

interface CheckoutClientProps {
  profile: Profile | null;
  storeSettings: StoreSettings;
}

export function CheckoutClient({
  profile,
  storeSettings,
}: CheckoutClientProps) {
  const { items, couponCode, discountAmount, applyCoupon, clearCoupon } =
    useCartStore();

  const [customerName, setCustomerName] = useState(profile?.full_name || "");
  const [customerEmail, setCustomerEmail] = useState(profile?.email || "");
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || "");
  const [deliveryMethod, setDeliveryMethod] = useState<"doorstep" | "pickup">(
    "doorstep"
  );
  const [state, setState] = useState(profile?.default_address?.state || "Lagos");
  const [lga, setLga] = useState(profile?.default_address?.lga || "");
  const [city, setCity] = useState(profile?.default_address?.city || "Lagos");
  const [street, setStreet] = useState(profile?.default_address?.street || "");
  const [landmark, setLandmark] = useState(
    profile?.default_address?.landmark || ""
  );
  const [notes, setNotes] = useState("");
  const [promoInput, setPromoInput] = useState(couponCode);
  const [submitting, setSubmitting] = useState(false);

  const { subtotal, totalYards } = getCartTotals(items);
  const shipping = getShippingQuote(
    state,
    Math.max(0, subtotal - discountAmount),
    deliveryMethod,
    storeSettings.free_shipping_threshold
  );
  const grandTotal = Math.max(0, subtotal - discountAmount + shipping.fee);

  const suggestedLgas = SAMPLE_LGAS_BY_STATE[state] ?? [];

  async function handleApplyPromo() {
    if (!promoInput.trim()) return;
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: promoInput.trim(), subtotal }),
    });
    const data = (await res.json()) as {
      valid: boolean;
      discountAmount: number;
      message: string;
      coupon?: { code: string };
    };
    if (data.valid) {
      applyCoupon(data.coupon?.code ?? promoInput.trim(), data.discountAmount);
      toast.success(data.message);
    } else {
      toast.error(data.message);
    }
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Your fabric bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          deliveryMethod,
          deliveryAddress: {
            street,
            city,
            lga,
            state,
            landmark,
          },
          couponCode: couponCode || null,
          notes,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            sellingUnit: i.sellingUnit,
            quantity: i.quantity,
          })),
        }),
      });

      const data = (await res.json()) as {
        authorizationUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.authorizationUrl) {
        toast.error(data.error || "Unable to start Paystack payment.");
        return;
      }

      toast.success("Redirecting to Paystack secure checkout...");
      window.location.href = data.authorizationUrl;
    } catch {
      toast.error("Network error starting checkout.");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="font-serif text-3xl font-bold text-[#1C1917]">
          Your Fabric Bag is Empty
        </h1>
        <p className="text-sm text-[#57534E]">
          Select your preferred African wrappers or yardage before checking out.
        </p>
        <Button asChild variant="primary" size="lg">
          <Link href="/shop">Explore Fabrics</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
          Secure Paystack Checkout
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
          Complete Your Order
        </h1>
      </div>

      <form
        onSubmit={handleCheckoutSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left: Customer & Nigerian Delivery Form */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-xl border border-[#E7E0D6] bg-white p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              1. Contact Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Chidinma Okafor"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address (for receipt)</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone / WhatsApp Number</Label>
                <Input
                  id="phone"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0803 000 0000"
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#E7E0D6] bg-white p-6 space-y-5">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              2. Delivery Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMethod("doorstep")}
                className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                  deliveryMethod === "doorstep"
                    ? "border-[#B45309] bg-[#FAF8F5] ring-2 ring-[#B45309]/20"
                    : "border-[#E7E0D6] hover:border-[#C26D2E]"
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-sm text-[#1C1917]">
                  <Truck className="h-4 w-4 text-[#B45309]" />
                  Nationwide Doorstep Delivery
                </div>
                <p className="text-xs text-[#57534E] mt-1">
                  Lagos (1–2 days) &amp; all 36 states + FCT (2–5 days)
                </p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod("pickup")}
                className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                  deliveryMethod === "pickup"
                    ? "border-[#B45309] bg-[#FAF8F5] ring-2 ring-[#B45309]/20"
                    : "border-[#E7E0D6] hover:border-[#C26D2E]"
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-sm text-[#1C1917]">
                  <Store className="h-4 w-4 text-[#0F766E]" />
                  Lagos Showroom Pickup (Free)
                </div>
                <p className="text-xs text-[#57534E] mt-1">
                  {storeSettings.showroom_address}
                </p>
              </button>
            </div>

            {deliveryMethod === "doorstep" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <Label htmlFor="state">State (Nigeria)</Label>
                  <select
                    id="state"
                    value={state}
                    onChange={(e) => {
                      setState(e.target.value);
                      setLga("");
                    }}
                    className="flex h-10 w-full rounded-md border border-[#DFD6C9] bg-white px-3 text-sm"
                  >
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="lga">LGA / Area</Label>
                  {suggestedLgas.length > 0 ? (
                    <select
                      id="lga"
                      required
                      value={lga}
                      onChange={(e) => setLga(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-[#DFD6C9] bg-white px-3 text-sm"
                    >
                      <option value="">Select LGA...</option>
                      {suggestedLgas.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                      <option value="Other">Other Area</option>
                    </select>
                  ) : (
                    <Input
                      id="lga"
                      required
                      value={lga}
                      onChange={(e) => setLga(e.target.value)}
                      placeholder="Enter Local Government Area"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="city">City / Town</Label>
                  <Input
                    id="city"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Lekki, Wuse II, Ibadan"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="landmark">Nearest Landmark (Optional)</Label>
                  <Input
                    id="landmark"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g. Opposite Admiralty Plaza"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="street">Street Address</Label>
                  <Input
                    id="street"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="House number, estate, and street name"
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-lg bg-[#F3EDE4] p-4 text-xs text-[#1C1917] flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Hanna&apos;s Place Flagship Studio</p>
                  <p className="text-[#57534E] mt-0.5">
                    {storeSettings.showroom_address} · Mon–Sat, 9:00 AM – 6:30 PM.
                    Bring your order number upon pickup.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="notes">Tailoring / Packaging Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Keep 12 yards continuous uncut, gift wrapping request..."
              />
            </div>
          </section>
        </div>

        {/* Right: Order Summary & Paystack CTA */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-xl border border-[#E7E0D6] bg-white p-6 space-y-5">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              Order Summary ({totalYards} yds)
            </h2>

            <div className="divide-y divide-[#F3EDE4] max-h-72 overflow-y-auto pr-1">
              {items.map((item) => {
                const calc = calculateLineTotal(
                  {
                    price_per_yard: item.pricePerYard,
                    price_half_piece: item.priceHalfPiece,
                    price_full_piece: item.priceFullPiece,
                    price_bundle: item.priceBundle,
                    wholesale_min_yards: item.wholesaleMinYards,
                    wholesale_discount_pct: item.wholesaleDiscountPct,
                  },
                  item.sellingUnit,
                  item.quantity
                );
                return (
                  <div key={item.key} className="flex gap-3 py-3">
                    <div className="relative h-16 w-14 rounded overflow-hidden shrink-0 bg-[#F3EDE4]">
                      <Image
                        src={item.imageUrl}
                        alt={item.productTitle}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#1C1917] line-clamp-1">
                        {item.productTitle}
                      </p>
                      <p className="text-[11px] text-[#57534E]">
                        {item.variantName} · {getUnitLabel(item.sellingUnit)} ×{" "}
                        {item.quantity}
                      </p>
                      <p className="text-xs font-bold text-[#1C1917] mt-1">
                        {formatNaira(calc.subtotal)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Promo code */}
            <div className="flex gap-2 pt-2 border-t border-[#F3EDE4]">
              <Input
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Promo code (HANNA10)"
                className="h-9 text-xs"
              />
              {couponCode ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    clearCoupon();
                    setPromoInput("");
                  }}
                >
                  Clear
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleApplyPromo}
                >
                  Apply
                </Button>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2 text-sm border-t border-[#F3EDE4] pt-4">
              <div className="flex justify-between text-[#57534E]">
                <span>Subtotal</span>
                <span>{formatNaira(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#0F766E] font-medium">
                  <span>Promo ({couponCode})</span>
                  <span>-{formatNaira(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#57534E]">
                <span>
                  Shipping ({shipping.zone} · {shipping.eta})
                </span>
                <span>
                  {shipping.fee === 0 ? (
                    <span className="text-[#0F766E] font-semibold">FREE</span>
                  ) : (
                    formatNaira(shipping.fee)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#1C1917] pt-3 border-t border-[#E7E0D6]">
                <span>Total to Pay</span>
                <span className="text-[#B45309]">
                  {formatNaira(grandTotal)}
                </span>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              <Lock className="h-4 w-4" />
              {submitting
                ? "Initializing Paystack..."
                : `Pay ${formatNaira(grandTotal)} with Paystack`}
            </Button>

            <p className="text-[11px] text-center text-[#57534E] flex items-center justify-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />
              Card, Bank Transfer, USSD &amp; Apple Pay verified server-side
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
