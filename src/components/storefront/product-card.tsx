"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SELLING_UNITS, type SellingUnit } from "@/lib/constants";
import type { ProductWithDetails } from "@/lib/supabase/types";
import { calculateUnitPrice, formatNaira } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";

interface ProductCardProps {
  product: ProductWithDetails;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [quickUnit, setQuickUnit] = useState<SellingUnit>("full_piece");

  const variant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const primaryImage =
    product.images[0]?.url ?? "/images/fabrics/ankara-royal.svg";

  const fullPiecePrice = variant
    ? calculateUnitPrice(variant, "full_piece")
    : 0;
  const inStock = (variant?.stock_yards ?? 0) > 0;

  function handleAdd(unit: SellingUnit) {
    if (!variant || !inStock) {
      toast.error("This colourway is currently out of stock.");
      return;
    }
    addItem({
      productId: product.id,
      productSlug: product.slug,
      productTitle: product.title,
      fabricType: product.fabric_type,
      variantId: variant.id,
      variantName: variant.name,
      sku: variant.sku,
      hexColor: variant.hex_color,
      imageUrl: primaryImage,
      sellingUnit: unit,
      quantity: 1,
      pricePerYard: variant.price_per_yard,
      priceHalfPiece: variant.price_half_piece,
      priceFullPiece: variant.price_full_piece,
      priceBundle: variant.price_bundle,
      wholesaleMinYards: variant.wholesale_min_yards,
      wholesaleDiscountPct: variant.wholesale_discount_pct,
      maxStockYards: variant.stock_yards,
    });
    toast.success(`Added ${product.title} to your bag`);
    setQuickViewOpen(false);
  }

  return (
    <>
      <motion.article
        whileHover={{ y: -3 }}
        transition={{ duration: 0.2 }}
        className="group flex flex-col rounded-xl border border-[#E7E0D6] bg-white overflow-hidden shadow-[0_1px_2px_rgba(28,25,23,0.04)] hover:shadow-lg transition-shadow"
      >
        {/* Tactile Hover-Zoom Image Frame */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F3EDE4]">
          <Link href={`/product/${product.slug}`} className="block h-full w-full">
            <Image
              src={primaryImage}
              alt={product.images[0]?.alt_text || product.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          </Link>

          {/* Badges */}
          <div className="absolute left-3 top-3 flex flex-col gap-1.5 pointer-events-none">
            <Badge variant="indigo" className="text-[10px] shadow-sm">
              {product.fabric_type}
            </Badge>
            {variant && variant.stock_yards <= variant.low_stock_threshold && variant.stock_yards > 0 && (
              <Badge variant="warning" className="text-[10px]">
                Only {variant.stock_yards} yds left
              </Badge>
            )}
          </div>

          {/* Hover Quick Actions */}
          <div className="absolute inset-x-3 bottom-3 flex gap-2 opacity-100 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-200">
            <Button
              type="button"
              variant="default"
              size="sm"
              className="flex-1 text-xs shadow-md"
              onClick={() => handleAdd("full_piece")}
              disabled={!inStock}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {inStock ? "Add 6 Yards" : "Sold Out"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="px-2.5 bg-white/95 shadow-md"
              onClick={() => setQuickViewOpen(true)}
              aria-label="Quick view fabric"
            >
              <Eye className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-1 flex-col p-4 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-[#57534E]">
            <span>{product.category?.name ?? product.fabric_type}</span>
            {product.review_count > 0 && (
              <span className="inline-flex items-center gap-1 text-[#1C1917] font-medium">
                <Star className="h-3 w-3 fill-[#B45309] text-[#B45309]" />
                {product.rating_avg.toFixed(1)}
              </span>
            )}
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="font-serif text-base font-semibold text-[#1C1917] leading-snug hover:text-[#B45309] transition-colors line-clamp-2"
          >
            {product.title}
          </Link>

          {/* Swatches */}
          {product.variants.length > 0 && (
            <div className="flex items-center gap-1.5 pt-0.5">
              {product.variants.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantIdx(idx)}
                  title={v.name}
                  className={`h-5 w-5 rounded-full border-2 transition-transform cursor-pointer ${
                    idx === selectedVariantIdx
                      ? "border-[#1C1917] scale-110"
                      : "border-white ring-1 ring-[#DFD6C9]"
                  }`}
                  style={{ backgroundColor: v.hex_color }}
                  aria-label={`Select ${v.name}`}
                />
              ))}
              <span className="text-[11px] text-[#57534E] ml-1 truncate">
                {variant?.name}
              </span>
            </div>
          )}

          {/* Price Block */}
          <div className="mt-auto pt-2 border-t border-[#F3EDE4] flex items-baseline justify-between">
            <div>
              <p className="text-sm font-bold text-[#1C1917]">
                {formatNaira(variant?.price_per_yard ?? 0)}
                <span className="text-[11px] font-normal text-[#57534E]">
                  {" "}
                  / yard
                </span>
              </p>
              <p className="text-[11px] text-[#B45309] font-medium">
                6-yd Piece: {formatNaira(fullPiecePrice)}
              </p>
            </div>
            <Link
              href={`/product/${product.slug}`}
              className="text-xs font-semibold text-[#1E3A5F] hover:underline"
            >
              Inspect →
            </Link>
          </div>
        </div>
      </motion.article>

      {/* Quick View Modal */}
      <Dialog open={quickViewOpen} onOpenChange={setQuickViewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{product.title}</DialogTitle>
            <DialogDescription>
              {product.fabric_type} · {product.origin} · Width: {product.width}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-[#F3EDE4]">
              <Image
                src={primaryImage}
                alt={product.title}
                fill
                className="object-cover"
              />
            </div>
            <div className="space-y-4">
              <p className="text-sm text-[#57534E] leading-relaxed line-clamp-4">
                {product.description}
              </p>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                  Select Cut / Unit
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {SELLING_UNITS.map((u) => {
                    const price = variant ? calculateUnitPrice(variant, u.id) : 0;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setQuickUnit(u.id)}
                        className={`rounded-lg border p-2.5 text-left transition-all cursor-pointer ${
                          quickUnit === u.id
                            ? "border-[#B45309] bg-[#FAF8F5] ring-1 ring-[#B45309]"
                            : "border-[#E7E0D6] hover:border-[#C26D2E]"
                        }`}
                      >
                        <p className="text-xs font-semibold text-[#1C1917]">
                          {u.label}
                        </p>
                        <p className="text-[11px] text-[#57534E]">{u.shortLabel}</p>
                        <p className="text-xs font-bold text-[#B45309] mt-1">
                          {formatNaira(price)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => handleAdd(quickUnit)}
                  disabled={!inStock}
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Bag —{" "}
                  {variant ? formatNaira(calculateUnitPrice(variant, quickUnit)) : ""}
                </Button>
                <Button asChild variant="outline">
                  <Link
                    href={`/product/${product.slug}`}
                    onClick={() => setQuickViewOpen(false)}
                  >
                    View Full Details &amp; Texture Zoom
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
