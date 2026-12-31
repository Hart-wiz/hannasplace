"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/primitives";
import { FABRIC_TYPES, OCCASIONS } from "@/lib/constants";
import type { Category, ProductWithDetails } from "@/lib/supabase/types";
import {
  CloudinaryUploader,
  type UploadedImageItem,
} from "./cloudinary-uploader";

interface VariantDraft {
  id?: string;
  name: string;
  sku: string;
  hex_color: string;
  price_per_yard: number;
  price_half_piece: number;
  price_full_piece: number;
  price_bundle: number;
  wholesale_min_yards: number;
  wholesale_discount_pct: number;
  stock_yards: number;
  low_stock_threshold: number;
  is_active: boolean;
}

interface ProductFormProps {
  categories: Category[];
  initialProduct?: ProductWithDetails | null;
}

export function ProductForm({ categories, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const [title, setTitle] = useState(initialProduct?.title || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [categoryId, setCategoryId] = useState(
    initialProduct?.category_id || categories[0]?.id || ""
  );
  const [fabricType, setFabricType] = useState(
    initialProduct?.fabric_type || "Ankara"
  );
  const [pattern, setPattern] = useState(initialProduct?.pattern || "");
  const [origin, setOrigin] = useState(initialProduct?.origin || "Nigeria");
  const [width, setWidth] = useState(
    initialProduct?.width || "45 inches (114 cm)"
  );
  const [weightGsm, setWeightGsm] = useState(
    initialProduct?.weight_gsm ? String(initialProduct.weight_gsm) : "160"
  );
  const [careInstructions, setCareInstructions] = useState(
    initialProduct?.care_instructions ||
      "Hand wash cold with mild detergent. Dry in shade. Warm iron on reverse."
  );
  const [occasionTags, setOccasionTags] = useState<string[]>(
    initialProduct?.occasion_tags || ["Weddings/Owambe"]
  );
  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.is_featured ?? false
  );
  const [isActive, setIsActive] = useState(initialProduct?.is_active ?? true);

  const [variants, setVariants] = useState<VariantDraft[]>(
    initialProduct?.variants.map((v) => ({
      id: v.id,
      name: v.name,
      sku: v.sku,
      hex_color: v.hex_color,
      price_per_yard: v.price_per_yard,
      price_half_piece: v.price_half_piece ?? v.price_per_yard * 3,
      price_full_piece: v.price_full_piece ?? v.price_per_yard * 6,
      price_bundle: v.price_bundle ?? v.price_per_yard * 11,
      wholesale_min_yards: v.wholesale_min_yards,
      wholesale_discount_pct: v.wholesale_discount_pct,
      stock_yards: v.stock_yards,
      low_stock_threshold: v.low_stock_threshold,
      is_active: v.is_active,
    })) || [
      {
        name: "Terracotta Gold",
        sku: `HP-FAB-${Math.floor(100 + Math.random() * 900)}`,
        hex_color: "#B45309",
        price_per_yard: 8000,
        price_half_piece: 23000,
        price_full_piece: 44000,
        price_bundle: 84000,
        wholesale_min_yards: 18,
        wholesale_discount_pct: 8,
        stock_yards: 60,
        low_stock_threshold: 12,
        is_active: true,
      },
    ]
  );

  const [images, setImages] = useState<UploadedImageItem[]>(
    initialProduct?.images.map((i) => ({
      cloudinary_public_id: i.cloudinary_public_id,
      url: i.url,
      alt_text: i.alt_text,
      sort_order: i.sort_order,
    })) || []
  );

  const [saving, setSaving] = useState(false);

  function toggleOccasion(tag: string) {
    setOccasionTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function updateVariant(idx: number, patch: Partial<VariantDraft>) {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, ...patch } : v))
    );
  }

  function addVariant() {
    setVariants((prev) => [
      ...prev,
      {
        name: "New Colourway",
        sku: `HP-VAR-${Math.floor(1000 + Math.random() * 9000)}`,
        hex_color: "#1E3A5F",
        price_per_yard: variants[0]?.price_per_yard || 8000,
        price_half_piece: variants[0]?.price_half_piece || 23000,
        price_full_piece: variants[0]?.price_full_piece || 44000,
        price_bundle: variants[0]?.price_bundle || 84000,
        wholesale_min_yards: 18,
        wholesale_discount_pct: 8,
        stock_yards: 36,
        low_stock_threshold: 12,
        is_active: true,
      },
    ]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      title,
      slug: slug || undefined,
      description,
      category_id: categoryId || null,
      fabric_type: fabricType,
      pattern: pattern || null,
      origin,
      width,
      weight_gsm: weightGsm ? Number(weightGsm) : null,
      care_instructions: careInstructions,
      occasion_tags: occasionTags,
      is_featured: isFeatured,
      is_active: isActive,
      variants,
      images,
    };

    try {
      const endpoint = isEditing
        ? `/api/admin/products/${initialProduct!.id}`
        : "/api/admin/products";
      const res = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "Failed to save product.");
        return;
      }
      toast.success(
        isEditing ? "Fabric updated successfully!" : "New fabric published!"
      );
      router.push("/admin/products");
      router.refresh();
    } catch {
      toast.error("Network error saving product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">
            Fabric Information &amp; Specifications
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="p-title">Fabric Title</Label>
            <Input
              id="p-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Royal Terracotta Super Wax Ankara"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="p-slug">URL Slug (optional — auto-generated)</Label>
            <Input
              id="p-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="royal-terracotta-super-wax-ankara"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="p-cat">Category</Label>
            <select
              id="p-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-[#DFD6C9] bg-white px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="p-type">Fabric Weave / Type</Label>
            <select
              id="p-type"
              value={fabricType}
              onChange={(e) => setFabricType(e.target.value)}
              className="flex h-10 w-full rounded-md border border-[#DFD6C9] bg-white px-3 text-sm"
            >
              {FABRIC_TYPES.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="p-pattern">Pattern / Motif</Label>
            <Input
              id="p-pattern"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="e.g. Geometric Medallion, Zari Floral"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="p-origin">Origin</Label>
            <Input
              id="p-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="p-width">Fabric Width</Label>
            <Input
              id="p-width"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="p-gsm">Weight (GSM)</Label>
            <Input
              id="p-gsm"
              type="number"
              value={weightGsm}
              onChange={(e) => setWeightGsm(e.target.value)}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="p-desc">Editorial Description</Label>
            <Textarea
              id="p-desc"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="p-care">Care Instructions</Label>
            <Input
              id="p-care"
              value={careInstructions}
              onChange={(e) => setCareInstructions(e.target.value)}
            />
          </div>

          <div className="sm:col-span-2 space-y-2">
            <Label>Occasions</Label>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((o) => (
                <button
                  key={o.slug}
                  type="button"
                  onClick={() => toggleOccasion(o.tag)}
                  className={`px-3 py-1 rounded-full text-xs border cursor-pointer ${
                    occasionTags.includes(o.tag)
                      ? "bg-[#B45309] text-white border-[#B45309]"
                      : "bg-white border-[#DFD6C9] text-[#1C1917]"
                  }`}
                >
                  {o.title}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-[#E7E0D6] p-3">
            <span className="text-sm font-medium">Featured on Home Page</span>
            <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#E7E0D6] p-3">
            <span className="text-sm font-medium">Active in Storefront</span>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </CardContent>
      </Card>

      {/* Cloudinary Drag-and-Drop Image Uploader */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">
            Fabric Gallery (Cloudinary)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
          <CloudinaryUploader
            images={images}
            onChange={setImages}
            defaultAlt={title || "Hanna's Place textile"}
          />
        </CardContent>
      </Card>

      {/* Colourways, Yardage Pricing & Stock */}
      <Card>
        <CardHeader className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg sm:text-xl">
              Colourways, Yardage Pricing &amp; Inventory
            </CardTitle>
            <p className="text-xs text-[#57534E] mt-1">
              Set Naira pricing per Yard, Half Piece (3 yds), Full Piece (6
              yds), and Bundle (12 yds).
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addVariant}
            className="w-full sm:w-auto shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Colourway
          </Button>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 space-y-4">
          {variants.map((v, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#E7E0D6] bg-[#FAF8F5]/60 p-4 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#1C1917]">
                  Variant #{idx + 1}
                </span>
                {variants.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-[#B91C1C]"
                    onClick={() =>
                      setVariants((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                <div className="space-y-1 col-span-2 sm:col-span-1">
                  <Label className="text-xs">Colourway Name</Label>
                  <Input
                    required
                    value={v.name}
                    onChange={(e) =>
                      updateVariant(idx, { name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1 col-span-2 sm:col-span-1">
                  <Label className="text-xs">SKU</Label>
                  <Input
                    required
                    value={v.sku}
                    onChange={(e) =>
                      updateVariant(idx, { sku: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1 col-span-2 sm:col-span-1">
                  <Label className="text-xs">Swatch Color</Label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={v.hex_color}
                      onChange={(e) =>
                        updateVariant(idx, { hex_color: e.target.value })
                      }
                      className="h-10 w-12 shrink-0 rounded border border-[#DFD6C9] bg-white p-1"
                    />
                    <Input
                      value={v.hex_color}
                      onChange={(e) =>
                        updateVariant(idx, { hex_color: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Stock (Yards)</Label>
                  <Input
                    type="number"
                    min={0}
                    required
                    value={v.stock_yards}
                    onChange={(e) =>
                      updateVariant(idx, {
                        stock_yards: Number(e.target.value),
                      })
                    }
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Price / Yard (₦)</Label>
                  <Input
                    type="number"
                    required
                    value={v.price_per_yard}
                    onChange={(e) =>
                      updateVariant(idx, {
                        price_per_yard: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Half Piece 3 yds (₦)</Label>
                  <Input
                    type="number"
                    value={v.price_half_piece}
                    onChange={(e) =>
                      updateVariant(idx, {
                        price_half_piece: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Full Piece 6 yds (₦)</Label>
                  <Input
                    type="number"
                    value={v.price_full_piece}
                    onChange={(e) =>
                      updateVariant(idx, {
                        price_full_piece: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Bundle 12 yds (₦)</Label>
                  <Input
                    type="number"
                    value={v.price_bundle}
                    onChange={(e) =>
                      updateVariant(idx, {
                        price_bundle: Number(e.target.value),
                      })
                    }
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Wholesale Min Yards</Label>
                  <Input
                    type="number"
                    value={v.wholesale_min_yards}
                    onChange={(e) =>
                      updateVariant(idx, {
                        wholesale_min_yards: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Wholesale Discount (%)</Label>
                  <Input
                    type="number"
                    value={v.wholesale_discount_pct}
                    onChange={(e) =>
                      updateVariant(idx, {
                        wholesale_discount_pct: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Low Stock Alert (Yds)</Label>
                  <Input
                    type="number"
                    value={v.low_stock_threshold}
                    onChange={(e) =>
                      updateVariant(idx, {
                        low_stock_threshold: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full sm:w-auto"
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : isEditing
              ? "Save Fabric Changes"
              : "Publish Fabric"}
        </Button>
      </div>
    </form>
  );
}
