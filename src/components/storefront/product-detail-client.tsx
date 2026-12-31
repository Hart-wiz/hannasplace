"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  CheckCircle2,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  ZoomIn,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/primitives";
import { SELLING_UNITS, type SellingUnit } from "@/lib/constants";
import type { ProductWithDetails, Review } from "@/lib/supabase/types";
import {
  buildWhatsAppUrl,
  calculateLineTotal,
  calculateUnitPrice,
  formatDate,
  formatNaira,
  getUnitYards,
} from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { ProductCard } from "./product-card";

interface ProductDetailClientProps {
  product: ProductWithDetails;
  relatedProducts: ProductWithDetails[];
  initialReviews: Review[];
  whatsappNumber: string;
}

export function ProductDetailClient({
  product,
  relatedProducts,
  initialReviews,
  whatsappNumber,
}: ProductDetailClientProps) {
  const addItem = useCartStore((s) => s.addItem);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [sellingUnit, setSellingUnit] = useState<SellingUnit>("full_piece");
  const [quantity, setQuantity] = useState(1);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [wishlisted, setWishlisted] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [submittingRev, setSubmittingRev] = useState(false);

  const variant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const images =
    product.images.length > 0
      ? product.images
      : [
          {
            id: "fallback",
            product_id: product.id,
            variant_id: null,
            cloudinary_public_id: "demo/ankara-royal",
            url: "/images/fabrics/ankara-royal.svg",
            alt_text: product.title,
            sort_order: 0,
          },
        ];
  const activeImage = images[activeImageIdx] ?? images[0]!;

  const calc = variant
    ? calculateLineTotal(variant, sellingUnit, quantity)
    : { unitPrice: 0, totalYards: 0, subtotal: 0, wholesaleApplied: false };

  const yardsPerUnit = getUnitYards(sellingUnit);
  const maxUnitsAvailable = variant
    ? Math.floor(variant.stock_yards / yardsPerUnit)
    : 0;
  const inStockForSelection = maxUnitsAvailable >= quantity && quantity > 0;

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    });
  }

  function handleAddToBag() {
    if (!variant || !inStockForSelection) {
      toast.error("Insufficient yardage in stock for this selection.");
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
      imageUrl: activeImage.url,
      sellingUnit,
      quantity,
      pricePerYard: variant.price_per_yard,
      priceHalfPiece: variant.price_half_piece,
      priceFullPiece: variant.price_full_piece,
      priceBundle: variant.price_bundle,
      wholesaleMinYards: variant.wholesale_min_yards,
      wholesaleDiscountPct: variant.wholesale_discount_pct,
      maxStockYards: variant.stock_yards,
    });
    toast.success(`Added ${calc.totalYards} yards of ${product.title} to your bag`);
  }

  async function handleToggleWishlist() {
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });
      if (res.status === 401) {
        toast.info("Sign in to save fabrics to your Wishlist.");
        return;
      }
      const data = (await res.json()) as { saved?: boolean };
      setWishlisted(Boolean(data.saved));
      toast.success(
        data.saved ? "Saved to your Wishlist" : "Removed from Wishlist"
      );
    } catch {
      toast.error("Could not update wishlist.");
    }
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingRev(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName: revName,
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      const data = (await res.json()) as { review?: Review; error?: string };
      if (!res.ok || !data.review) {
        toast.error(data.error || "Unable to post review.");
        return;
      }
      setReviews((prev) => [data.review!, ...prev]);
      setRevName("");
      setRevTitle("");
      setRevComment("");
      toast.success("Thank you for reviewing this fabric!");
    } catch {
      toast.error("Unable to post review.");
    } finally {
      setSubmittingRev(false);
    }
  }

  const whatsappShareUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hello Hanna's Place! I'm interested in "${product.title}" (${variant?.name ?? ""}) — ${calc.totalYards} yards (${formatNaira(calc.subtotal)}). Is it ready for dispatch?`
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-12 space-y-10 sm:space-y-16 overflow-x-clip">
      {/* Breadcrumbs */}
      <nav className="text-xs text-[#57534E] flex items-center gap-1.5 sm:gap-2 flex-wrap">
        <Link href="/" className="hover:text-[#B45309]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#B45309]">
          Shop
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="hover:text-[#B45309]"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#1C1917] font-medium truncate max-w-[200px] sm:max-w-none">
          {product.title}
        </span>
      </nav>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        {/* Left: Zoom-to-Inspect Gallery */}
        <div className="lg:col-span-6 space-y-3 sm:space-y-4">
          <div
            onMouseEnter={() => setZoomActive(true)}
            onMouseLeave={() => setZoomActive(false)}
            onMouseMove={handleMouseMove}
            onClick={() => setZoomActive((z) => !z)}
            className="relative aspect-[4/5] w-full rounded-xl sm:rounded-2xl overflow-hidden border border-[#E7E0D6] bg-[#F3EDE4] cursor-zoom-in select-none"
          >
            <Image
              src={activeImage.url}
              alt={activeImage.alt_text || product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-200"
              style={
                zoomActive
                  ? {
                      transform: "scale(2.15)",
                      transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                    }
                  : undefined
              }
            />
            <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 rounded-full bg-[#1C1917]/80 text-white px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs flex items-center gap-1.5 backdrop-blur-sm pointer-events-none">
              <ZoomIn className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span>
                {zoomActive
                  ? "Inspecting weave (2.15×)"
                  : "Tap or hover to inspect weave"}
              </span>
            </div>
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    idx === activeImageIdx
                      ? "border-[#B45309] ring-2 ring-[#B45309]/25"
                      : "border-[#E7E0D6] opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt_text || product.title}
                    fill
                    className="object-cover"
                    sizes="120px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Textile Unit Selector & Details */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <Badge variant="indigo">{product.fabric_type}</Badge>
              {product.occasion_tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#1C1917] leading-tight">
              {product.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1 font-semibold text-[#1C1917]">
                <Star className="h-4 w-4 fill-[#B45309] text-[#B45309]" />
                {product.rating_avg.toFixed(1)}
                <span className="text-[#57534E] font-normal">
                  ({reviews.length || product.review_count} reviews)
                </span>
              </span>
              <span className="text-[#DFD6C9]">|</span>
              <span className="text-xs text-[#57534E]">
                SKU: <strong className="text-[#1C1917]">{variant?.sku}</strong>
              </span>
            </div>
          </div>

          <p className="text-sm text-[#57534E] leading-relaxed">
            {product.description}
          </p>

          {/* Colourway Variant Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#57534E]">
                  Colourway:{" "}
                  <strong className="text-[#1C1917]">{variant?.name}</strong>
                </span>
                {variant && (
                  <span
                    className={`font-medium ${
                      variant.stock_yards <= variant.low_stock_threshold
                        ? "text-[#B45309]"
                        : "text-[#0F766E]"
                    }`}
                  >
                    {variant.stock_yards > 0
                      ? `${variant.stock_yards} yards in stock`
                      : "Out of stock"}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantIdx(idx);
                      setQuantity(1);
                    }}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      idx === selectedVariantIdx
                        ? "border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]"
                        : "border-[#DFD6C9] bg-white text-[#1C1917] hover:border-[#B45309]"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/60 shrink-0"
                      style={{ backgroundColor: v.hex_color }}
                    />
                    <span>{v.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Textile-Specific Selling Unit Selector */}
          <div className="space-y-3 rounded-xl border border-[#E7E0D6] bg-white p-3.5 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E] flex items-center gap-1.5">
                <Ruler className="h-3.5 w-3.5 text-[#B45309]" />
                Choose Fabric Cut / Length
              </span>
              <span className="text-[11px] sm:text-xs text-[#0F766E] font-medium">
                {variant?.wholesale_discount_pct}% off orders ≥{" "}
                {variant?.wholesale_min_yards} yds
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              {SELLING_UNITS.map((u) => {
                const unitPrice = variant
                  ? calculateUnitPrice(variant, u.id)
                  : 0;
                const disabled = !variant || variant.stock_yards < u.yards;
                return (
                  <button
                    key={u.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setSellingUnit(u.id);
                      setQuantity(1);
                    }}
                    className={`rounded-xl border p-2.5 sm:p-3 text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      sellingUnit === u.id
                        ? "border-[#B45309] bg-[#FAF8F5] ring-2 ring-[#B45309]/25"
                        : "border-[#E7E0D6] bg-white hover:border-[#C26D2E]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="text-xs sm:text-sm font-semibold text-[#1C1917]">
                        {u.label}
                      </span>
                      <Badge
                        variant="secondary"
                        className="text-[9px] sm:text-[10px] px-1.5 sm:px-2"
                      >
                        {u.shortLabel}
                      </Badge>
                    </div>
                    <p className="hidden sm:block text-[11px] text-[#57534E] mt-1 line-clamp-1">
                      {u.description}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#B45309] mt-1.5 sm:mt-2">
                      {formatNaira(unitPrice)}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Quantity & Calculated Price */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F3EDE4]">
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="text-xs font-medium text-[#57534E]">Qty:</span>
                <div className="inline-flex items-center rounded-md border border-[#DFD6C9] bg-[#FAF8F5]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="h-9 w-9 flex items-center justify-center hover:bg-[#F3EDE4] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 sm:w-10 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(Math.max(1, maxUnitsAvailable), q + 1)
                      )
                    }
                    className="h-9 w-9 flex items-center justify-center hover:bg-[#F3EDE4] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <span className="text-xs text-[#57534E]">
                  = <strong className="text-[#1C1917]">{calc.totalYards} yds</strong>
                </span>
              </div>

              <div className="text-right">
                <p className="text-xl sm:text-2xl font-bold text-[#1C1917]">
                  {formatNaira(calc.subtotal)}
                </p>
                {calc.wholesaleApplied && (
                  <p className="text-[11px] sm:text-xs font-medium text-[#0F766E] flex items-center justify-end gap-1">
                    <Sparkles className="h-3 w-3" />
                    Wholesale applied
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
            <Button
              type="button"
              variant="primary"
              size="lg"
              className="w-full sm:flex-1"
              onClick={handleAddToBag}
              disabled={!inStockForSelection}
            >
              <ShoppingBag className="h-4 w-4" />
              {inStockForSelection
                ? `Add ${calc.totalYards} Yards to Bag`
                : "Out of Stock for Cut"}
            </Button>

            <div className="grid grid-cols-2 sm:flex gap-2.5 sm:gap-3">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
                onClick={handleToggleWishlist}
                aria-label="Save to wishlist"
              >
                <Heart
                  className={`h-4 w-4 ${wishlisted ? "fill-[#B45309] text-[#B45309]" : ""}`}
                />
                <span className="sm:hidden">
                  {wishlisted ? "Saved" : "Wishlist"}
                </span>
              </Button>

              <Button asChild variant="emerald" size="lg" className="w-full sm:w-auto">
                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
              </Button>
            </div>
          </div>

          {/* Trust Micro-Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 text-xs text-[#57534E] pt-1">
            <div className="flex items-center gap-2 rounded-lg bg-[#F3EDE4]/70 p-2.5">
              <ShieldCheck className="h-4 w-4 text-[#0F766E] shrink-0" />
              <span>100% Authentic Guaranteed</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-[#F3EDE4]/70 p-2.5">
              <Truck className="h-4 w-4 text-[#B45309] shrink-0" />
              <span>1–4 Day Nigeria Delivery</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-[#F3EDE4]/70 p-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#1E3A5F] shrink-0" />
              <span>Precision Measured Cuts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specs, Care & Customer Reviews Tabs */}
      <Tabs defaultValue="specs" className="w-full">
        <TabsList className="w-full sm:w-auto justify-start overflow-x-auto h-auto p-1">
          <TabsTrigger value="specs" className="text-xs sm:text-sm">
            Specifications
          </TabsTrigger>
          <TabsTrigger value="care" className="text-xs sm:text-sm">
            Care &amp; Tailoring
          </TabsTrigger>
          <TabsTrigger value="reviews" className="text-xs sm:text-sm">
            Reviews ({reviews.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="specs">
          <div className="rounded-xl border border-[#E7E0D6] bg-white p-4 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-sm">
            <div>
              <p className="text-[11px] sm:text-xs uppercase tracking-wider text-[#8C857B]">
                Fabric Weave
              </p>
              <p className="font-semibold text-[#1C1917] mt-1">
                {product.fabric_type}
              </p>
            </div>
            <div>
              <p className="text-[11px] sm:text-xs uppercase tracking-wider text-[#8C857B]">
                Origin
              </p>
              <p className="font-semibold text-[#1C1917] mt-1">
                {product.origin}
              </p>
            </div>
            <div>
              <p className="text-[11px] sm:text-xs uppercase tracking-wider text-[#8C857B]">
                Fabric Width
              </p>
              <p className="font-semibold text-[#1C1917] mt-1">
                {product.width}
              </p>
            </div>
            <div>
              <p className="text-[11px] sm:text-xs uppercase tracking-wider text-[#8C857B]">
                Pattern &amp; Weight
              </p>
              <p className="font-semibold text-[#1C1917] mt-1">
                {product.pattern || "Heritage Motif"}
                {product.weight_gsm ? ` · ${product.weight_gsm} GSM` : ""}
              </p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="care">
          <div className="rounded-xl border border-[#E7E0D6] bg-white p-4 sm:p-6 space-y-3 text-sm text-[#57534E]">
            <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
              Preserving Your Wrapper
            </h3>
            <p>
              {product.care_instructions ||
                "Hand wash cold with mild detergent, dry in shade, and press on reverse."}
            </p>
            <p>
              <strong>Tailoring Note:</strong> A standard 6-yard Full Piece
              comfortably sews a full Iro &amp; Buba, floor-length Owambe gown,
              or a tailored men&apos;s kaftan + trousers. For voluminous Agbada
              embroidery or Aso-Ebi group coordination, select our 12-yard Bundle
              or request a{" "}
              <Link href="/wholesale" className="text-[#B45309] underline">
                Wholesale Quote
              </Link>
              .
            </p>
          </div>
        </TabsContent>

        <TabsContent value="reviews">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            <div className="lg:col-span-7 space-y-4">
              {reviews.length === 0 ? (
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-8 text-center text-sm text-[#57534E]">
                  Be the first to review this fabric!
                </div>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-[#E7E0D6] bg-white p-4 sm:p-5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm text-[#1C1917]">
                          {rev.author_name}
                        </p>
                        <div className="flex items-center gap-1 mt-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < rev.rating
                                  ? "fill-[#B45309] text-[#B45309]"
                                  : "text-[#DFD6C9]"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-[#8C857B]">
                        {formatDate(rev.created_at)}
                      </span>
                    </div>
                    {rev.title && (
                      <p className="font-serif font-semibold text-[#1C1917]">
                        {rev.title}
                      </p>
                    )}
                    <p className="text-sm text-[#57534E] leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 rounded-xl border border-[#E7E0D6] bg-white p-4 sm:p-6 space-y-4 h-fit"
            >
              <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                Write a Fabric Review
              </h3>
              <div className="space-y-1.5">
                <Label htmlFor="rev-name">Your Name &amp; City</Label>
                <Input
                  id="rev-name"
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="e.g. Ngozi U. (Abuja)"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Rating</Label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRevRating(n)}
                      className="p-1 cursor-pointer"
                      aria-label={`Rate ${n} stars`}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          n <= revRating
                            ? "fill-[#B45309] text-[#B45309]"
                            : "text-[#DFD6C9]"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rev-title">Headline</Label>
                <Input
                  id="rev-title"
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="e.g. Rich weave and vibrant dyes"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rev-comment">Your Experience</Label>
                <Textarea
                  id="rev-comment"
                  required
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="How did the fabric feel, drape, and tailor?"
                />
              </div>
              <Button
                type="submit"
                variant="default"
                className="w-full"
                disabled={submittingRev}
              >
                {submittingRev ? "Posting..." : "Submit Review"}
              </Button>
            </form>
          </div>
        </TabsContent>
      </Tabs>

      {/* Related Fabrics — Minimum 2 columns on mobile */}
      {relatedProducts.length > 0 && (
        <section className="space-y-5 sm:space-y-6 pt-2 sm:pt-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
                Curated Pairings
              </p>
              <h2 className="font-serif text-xl sm:text-3xl font-bold text-[#1C1917] mt-1">
                You May Also Love
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs sm:text-sm font-semibold text-[#B45309] hover:underline shrink-0"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
