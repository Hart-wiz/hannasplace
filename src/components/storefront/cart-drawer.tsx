"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, ShoppingBag, Tag, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SELLING_UNITS, type SellingUnit } from "@/lib/constants";
import { calculateLineTotal, formatNaira } from "@/lib/utils";
import { getCartTotals, useCartStore } from "@/store/cart-store";

interface CartDrawerProps {
  freeShippingThreshold?: number;
}

export function CartDrawer({ freeShippingThreshold = 150000 }: CartDrawerProps) {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    updateSellingUnit,
    couponCode,
    discountAmount,
    applyCoupon,
    clearCoupon,
  } = useCartStore();

  const [promoInput, setPromoInput] = useState(couponCode);
  const [applyingPromo, setApplyingPromo] = useState(false);

  const { subtotal, totalYards } = getCartTotals(items);
  const remainingForFreeShipping = Math.max(
    0,
    freeShippingThreshold - (subtotal - discountAmount)
  );
  const progressPct = Math.min(
    100,
    Math.round(((subtotal - discountAmount) / freeShippingThreshold) * 100)
  );

  async function handleApplyPromo(e: React.FormEvent) {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setApplyingPromo(true);
    try {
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
    } catch {
      toast.error("Unable to apply promo code right now.");
    } finally {
      setApplyingPromo(false);
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent side="right" className="p-0 flex flex-col">
        <SheetHeader className="border-b border-[#E7E0D6] pb-4 bg-white">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#B45309]" />
            Your Fabric Bag
          </SheetTitle>
          <SheetDescription>
            {items.length === 0
              ? "Select wrappers by the yard, half-piece, or full 6-yard piece."
              : `${items.length} item(s) · ${totalYards} total yards selected`}
          </SheetDescription>
        </SheetHeader>

        {/* Free shipping indicator */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F3EDE4]/70 border-b border-[#E7E0D6] space-y-1.5">
            <p className="text-xs text-[#1C1917] flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-[#0F766E]" />
              {remainingForFreeShipping === 0 ? (
                <span className="font-medium text-[#0F766E]">
                  You unlocked complimentary nationwide delivery!
                </span>
              ) : (
                <span>
                  Add{" "}
                  <strong>{formatNaira(remainingForFreeShipping)}</strong> more
                  for free nationwide delivery.
                </span>
              )}
            </p>
            <div className="h-1.5 w-full rounded-full bg-[#E7E0D6] overflow-hidden">
              <div
                className="h-full bg-[#0F766E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="h-14 w-14 rounded-full bg-[#F3EDE4] flex items-center justify-center text-[#B45309]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="font-serif text-lg font-semibold text-[#1C1917]">
                  Your bag is empty
                </p>
                <p className="text-xs text-[#57534E] max-w-xs">
                  Explore our curated Ankara, Aso-Oke, George, and French Bridal
                  Lace collections.
                </p>
              </div>
              <Button asChild variant="primary" onClick={closeCart}>
                <Link href="/shop">Explore Fabrics</Link>
              </Button>
            </div>
          ) : (
            items.map((item) => {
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
                <div
                  key={item.key}
                  className="flex gap-3.5 rounded-xl border border-[#E7E0D6] bg-white p-3"
                >
                  <Link
                    href={`/product/${item.productSlug}`}
                    onClick={closeCart}
                    className="relative h-24 w-20 rounded-lg overflow-hidden shrink-0 bg-[#F3EDE4]"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.productTitle}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.productSlug}`}
                        onClick={closeCart}
                        className="font-serif text-sm font-semibold text-[#1C1917] leading-snug hover:text-[#B45309] line-clamp-2"
                      >
                        {item.productTitle}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="text-[#8C857B] hover:text-[#B91C1C] p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-[#57534E]">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/10"
                        style={{ backgroundColor: item.hexColor }}
                      />
                      <span>{item.variantName}</span>
                    </div>

                    {/* Inline selling unit switcher */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <select
                        value={item.sellingUnit}
                        onChange={(e) =>
                          updateSellingUnit(
                            item.key,
                            e.target.value as SellingUnit
                          )
                        }
                        aria-label="Fabric selling unit"
                        className="h-7 rounded border border-[#DFD6C9] bg-[#FAF8F5] px-1.5 text-[11px] text-[#1C1917]"
                      >
                        {SELLING_UNITS.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.label} ({u.yards} yd{u.yards > 1 ? "s" : ""})
                          </option>
                        ))}
                      </select>

                      <div className="inline-flex items-center rounded border border-[#DFD6C9]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity - 1)
                          }
                          className="h-7 w-7 flex items-center justify-center hover:bg-[#F3EDE4]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity + 1)
                          }
                          className="h-7 w-7 flex items-center justify-center hover:bg-[#F3EDE4]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-[#57534E]">
                        {calc.totalYards} yard{calc.totalYards > 1 ? "s" : ""}
                        {calc.wholesaleApplied && (
                          <span className="ml-1.5 text-[#0F766E] font-medium">
                            (Wholesale applied)
                          </span>
                        )}
                      </span>
                      <span className="text-sm font-bold text-[#1C1917]">
                        {formatNaira(calc.subtotal)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer summary + promo code + checkout button */}
        {items.length > 0 && (
          <div className="border-t border-[#E7E0D6] bg-white p-6 space-y-4">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="h-3.5 w-3.5 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Promo code (e.g. HANNA10)"
                  className="pl-8 h-9 text-xs"
                />
              </div>
              {couponCode ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9"
                  onClick={() => {
                    clearCoupon();
                    setPromoInput("");
                  }}
                >
                  Remove
                </Button>
              ) : (
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  className="h-9"
                  disabled={applyingPromo}
                >
                  Apply
                </Button>
              )}
            </form>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#57534E]">
                <span>Subtotal ({totalYards} yds)</span>
                <span>{formatNaira(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#0F766E] font-medium">
                  <span>Promo ({couponCode})</span>
                  <span>-{formatNaira(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#1C1917] pt-2 border-t border-[#F3EDE4]">
                <span>Estimated Total</span>
                <span className="text-[#B45309]">
                  {formatNaira(Math.max(0, subtotal - discountAmount))}
                </span>
              </div>
              <p className="text-[11px] text-[#8C857B]">
                Delivery fee calculated by Nigerian state at checkout.
              </p>
            </div>

            <Button
              asChild
              variant="primary"
              size="lg"
              className="w-full"
              onClick={closeCart}
            >
              <Link href="/checkout">Proceed to Secure Checkout</Link>
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
