import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { SellingUnit } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNaira(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function nairaToKobo(amount: number): number {
  return Math.round(amount * 100);
}

export function koboToNaira(kobo: number): number {
  return Math.round(kobo / 100);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getUnitYards(unit: SellingUnit): number {
  switch (unit) {
    case "yard":
      return 1;
    case "half_piece":
      return 3;
    case "full_piece":
      return 6;
    case "bundle":
      return 12;
  }
}

export function getUnitLabel(unit: SellingUnit): string {
  switch (unit) {
    case "yard":
      return "Per Yard (1 yd)";
    case "half_piece":
      return "Half Piece (3 yds)";
    case "full_piece":
      return "Full Piece (6 yds)";
    case "bundle":
      return "Bundle (12 yds)";
  }
}

export interface VariantPriceInput {
  price_per_yard: number;
  price_half_piece?: number | null;
  price_full_piece?: number | null;
  price_bundle?: number | null;
  wholesale_min_yards?: number | null;
  wholesale_discount_pct?: number | null;
}

export function calculateUnitPrice(
  variant: VariantPriceInput,
  unit: SellingUnit
): number {
  switch (unit) {
    case "yard":
      return variant.price_per_yard;
    case "half_piece":
      return variant.price_half_piece ?? variant.price_per_yard * 3;
    case "full_piece":
      return variant.price_full_piece ?? variant.price_per_yard * 6;
    case "bundle": {
      if (variant.price_bundle) return variant.price_bundle;
      const base = (variant.price_full_piece ?? variant.price_per_yard * 6) * 2;
      const discount = variant.wholesale_discount_pct ?? 5;
      return Math.round(base * (1 - discount / 100));
    }
  }
}

export function calculateLineTotal(
  variant: VariantPriceInput,
  unit: SellingUnit,
  quantity: number
): { unitPrice: number; totalYards: number; subtotal: number; wholesaleApplied: boolean } {
  const yardsPerUnit = getUnitYards(unit);
  const totalYards = yardsPerUnit * quantity;
  const baseUnitPrice = calculateUnitPrice(variant, unit);
  let subtotal = baseUnitPrice * quantity;
  let wholesaleApplied = false;

  const minYards = variant.wholesale_min_yards ?? 18;
  const discountPct = variant.wholesale_discount_pct ?? 0;

  if (discountPct > 0 && totalYards >= minYards && unit !== "bundle") {
    subtotal = Math.round(subtotal * (1 - discountPct / 100));
    wholesaleApplied = true;
  }

  return {
    unitPrice: baseUnitPrice,
    totalYards,
    subtotal,
    wholesaleApplied,
  };
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `HP-${y}${m}${d}-${rand}`;
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateString));
}

export function formatDateTime(dateString: string): string {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleaned = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}
