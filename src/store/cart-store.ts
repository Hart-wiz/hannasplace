"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { SellingUnit } from "@/lib/constants";
import { calculateLineTotal, getUnitYards } from "@/lib/utils";

export interface CartItem {
  key: string; // `${variantId}:${sellingUnit}`
  productId: string;
  productSlug: string;
  productTitle: string;
  fabricType: string;
  variantId: string;
  variantName: string;
  sku: string;
  hexColor: string;
  imageUrl: string;
  sellingUnit: SellingUnit;
  quantity: number;
  pricePerYard: number;
  priceHalfPiece: number | null;
  priceFullPiece: number | null;
  priceBundle: number | null;
  wholesaleMinYards: number;
  wholesaleDiscountPct: number;
  maxStockYards: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  couponCode: string;
  discountAmount: number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, "key">) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  updateSellingUnit: (key: string, nextUnit: SellingUnit) => void;
  applyCoupon: (code: string, discountAmount: number) => void;
  clearCoupon: () => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      couponCode: "",
      discountAmount: 0,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      addItem: (incoming) => {
        const key = `${incoming.variantId}:${incoming.sellingUnit}`;
        const existing = get().items.find((i) => i.key === key);
        const yardsPerUnit = getUnitYards(incoming.sellingUnit);

        if (existing) {
          const nextQty = existing.quantity + incoming.quantity;
          const cappedQty = Math.max(
            1,
            Math.min(
              nextQty,
              Math.floor(incoming.maxStockYards / yardsPerUnit) || 1
            )
          );
          set({
            items: get().items.map((i) =>
              i.key === key ? { ...i, quantity: cappedQty } : i
            ),
            isOpen: true,
          });
        } else {
          set({
            items: [...get().items, { ...incoming, key }],
            isOpen: true,
          });
        }
      },

      removeItem: (key) =>
        set((s) => ({
          items: s.items.filter((i) => i.key !== key),
        })),

      updateQuantity: (key, quantity) => {
        if (quantity <= 0) {
          get().removeItem(key);
          return;
        }
        set((s) => ({
          items: s.items.map((i) => {
            if (i.key !== key) return i;
            const maxUnits = Math.max(
              1,
              Math.floor(i.maxStockYards / getUnitYards(i.sellingUnit))
            );
            return { ...i, quantity: Math.min(quantity, maxUnits) };
          }),
        }));
      },

      updateSellingUnit: (key, nextUnit) => {
        const item = get().items.find((i) => i.key === key);
        if (!item) return;
        const newKey = `${item.variantId}:${nextUnit}`;
        const filtered = get().items.filter((i) => i.key !== key);
        const existingTarget = filtered.find((i) => i.key === newKey);

        if (existingTarget) {
          set({
            items: filtered.map((i) =>
              i.key === newKey
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            ),
          });
        } else {
          set({
            items: [
              ...filtered,
              {
                ...item,
                key: newKey,
                sellingUnit: nextUnit,
              },
            ],
          });
        }
      },

      applyCoupon: (code, discountAmount) =>
        set({ couponCode: code.toUpperCase(), discountAmount }),

      clearCoupon: () => set({ couponCode: "", discountAmount: 0 }),

      clearCart: () => set({ items: [], couponCode: "", discountAmount: 0 }),
    }),
    {
      name: "hannas-place-cart-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        discountAmount: state.discountAmount,
      }),
    }
  )
);

export function getCartTotals(items: CartItem[]) {
  let subtotal = 0;
  let totalYards = 0;
  let itemCount = 0;

  for (const item of items) {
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
    subtotal += calc.subtotal;
    totalYards += calc.totalYards;
    itemCount += item.quantity;
  }

  return { subtotal, totalYards, itemCount };
}
