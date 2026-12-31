"use client";

import { useMemo, useState } from "react";
import { Filter, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/primitives";
import { FABRIC_TYPES, OCCASIONS } from "@/lib/constants";
import type { Category, ProductWithDetails } from "@/lib/supabase/types";
import { formatNaira } from "@/lib/utils";
import { ProductCard } from "./product-card";

interface ShopCatalogClientProps {
  products: ProductWithDetails[];
  categories: Category[];
  initialCategory?: string;
  initialOccasion?: string;
  initialSearch?: string;
}

export function ShopCatalogClient({
  products,
  categories,
  initialCategory = "all",
  initialOccasion = "all",
  initialSearch = "",
}: ShopCatalogClientProps) {
  const [category, setCategory] = useState(initialCategory);
  const [fabricType, setFabricType] = useState("all");
  const [occasion, setOccasion] = useState(initialOccasion);
  const [colorQuery, setColorQuery] = useState("all");
  const [search, setSearch] = useState(initialSearch);
  const [maxPrice, setMaxPrice] = useState<number>(40000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<
    "newest" | "price-asc" | "price-desc" | "best-selling"
  >("best-selling");
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const activeFilterCount =
    (category !== "all" ? 1 : 0) +
    (fabricType !== "all" ? 1 : 0) +
    (occasion !== "all" ? 1 : 0) +
    (colorQuery !== "all" ? 1 : 0) +
    (maxPrice < 40000 ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      for (const v of p.variants) {
        if (!map.has(v.name)) map.set(v.name, v.hex_color);
      }
    }
    return Array.from(map.entries()).slice(0, 10);
  }, [products]);

  const filtered = useMemo(() => {
    let list = [...products];

    if (category !== "all") {
      list = list.filter((p) => p.category?.slug === category);
    }
    if (fabricType !== "all") {
      list = list.filter((p) =>
        p.fabric_type.toLowerCase().includes(fabricType.toLowerCase())
      );
    }
    if (occasion !== "all") {
      list = list.filter((p) =>
        p.occasion_tags.some((t) =>
          t.toLowerCase().includes(occasion.toLowerCase())
        )
      );
    }
    if (colorQuery !== "all") {
      list = list.filter((p) =>
        p.variants.some((v) =>
          v.name.toLowerCase().includes(colorQuery.toLowerCase())
        )
      );
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.fabric_type.toLowerCase().includes(q) ||
          (p.pattern ?? "").toLowerCase().includes(q) ||
          p.variants.some((v) => v.name.toLowerCase().includes(q))
      );
    }
    list = list.filter(
      (p) => (p.variants[0]?.price_per_yard ?? 0) <= maxPrice
    );
    if (inStockOnly) {
      list = list.filter((p) => p.variants.some((v) => v.stock_yards > 0));
    }

    switch (sort) {
      case "price-asc":
        list.sort(
          (a, b) =>
            (a.variants[0]?.price_per_yard ?? 0) -
            (b.variants[0]?.price_per_yard ?? 0)
        );
        break;
      case "price-desc":
        list.sort(
          (a, b) =>
            (b.variants[0]?.price_per_yard ?? 0) -
            (a.variants[0]?.price_per_yard ?? 0)
        );
        break;
      case "best-selling":
        list.sort((a, b) => b.sales_count - a.sales_count);
        break;
      case "newest":
      default:
        list.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
    }

    return list;
  }, [
    products,
    category,
    fabricType,
    occasion,
    colorQuery,
    search,
    maxPrice,
    inStockOnly,
    sort,
  ]);

  function resetFilters() {
    setCategory("all");
    setFabricType("all");
    setOccasion("all");
    setColorQuery("all");
    setSearch("");
    setMaxPrice(40000);
    setInStockOnly(false);
  }

  const FilterControls = (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#57534E] mb-3">
          Category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors cursor-pointer ${
              category === "all"
                ? "bg-[#1C1917] text-[#FAF8F5] font-medium"
                : "text-[#1C1917] hover:bg-[#F3EDE4]"
            }`}
          >
            All Collections
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.slug)}
              className={`w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors cursor-pointer ${
                category === c.slug
                  ? "bg-[#1C1917] text-[#FAF8F5] font-medium"
                  : "text-[#1C1917] hover:bg-[#F3EDE4]"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Fabric Type */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#57534E] mb-3">
          Fabric Weave / Type
        </h3>
        <select
          value={fabricType}
          onChange={(e) => setFabricType(e.target.value)}
          className="w-full h-10 rounded-md border border-[#DFD6C9] bg-white px-3 text-sm"
        >
          <option value="all">All Fabric Types</option>
          {FABRIC_TYPES.map((ft) => (
            <option key={ft} value={ft}>
              {ft}
            </option>
          ))}
        </select>
      </div>

      {/* Occasion */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#57534E] mb-3">
          Occasion
        </h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setOccasion("all")}
            className={`px-2.5 py-1 rounded-full text-xs border cursor-pointer ${
              occasion === "all"
                ? "bg-[#B45309] text-white border-[#B45309]"
                : "bg-white border-[#DFD6C9] text-[#1C1917]"
            }`}
          >
            Any
          </button>
          {OCCASIONS.map((o) => (
            <button
              key={o.slug}
              type="button"
              onClick={() => setOccasion(o.tag)}
              className={`px-2.5 py-1 rounded-full text-xs border cursor-pointer ${
                occasion === o.tag
                  ? "bg-[#B45309] text-white border-[#B45309]"
                  : "bg-white border-[#DFD6C9] text-[#1C1917]"
              }`}
            >
              {o.title}
            </button>
          ))}
        </div>
      </div>

      {/* Color Swatches */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#57534E] mb-3">
          Colourway
        </h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setColorQuery("all")}
            className={`px-2.5 py-1 rounded-full text-xs border cursor-pointer ${
              colorQuery === "all"
                ? "bg-[#1C1917] text-white border-[#1C1917]"
                : "bg-white border-[#DFD6C9]"
            }`}
          >
            All
          </button>
          {availableColors.map(([name, hex]) => (
            <button
              key={name}
              type="button"
              onClick={() => setColorQuery(name)}
              title={name}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] cursor-pointer ${
                colorQuery === name
                  ? "border-[#1C1917] bg-[#F3EDE4] font-semibold"
                  : "border-[#E7E0D6] bg-white"
              }`}
            >
              <span
                className="h-3 w-3 rounded-full border border-black/15"
                style={{ backgroundColor: hex }}
              />
              <span className="max-w-[90px] truncate">{name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Max Price per Yard */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#57534E]">
            Max Price / Yard
          </h3>
          <span className="text-xs font-bold text-[#B45309]">
            {formatNaira(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={3000}
          max={40000}
          step={1000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#B45309]"
        />
      </div>

      {/* In Stock Toggle */}
      <div className="flex items-center justify-between rounded-lg border border-[#E7E0D6] bg-white p-3">
        <span className="text-sm font-medium text-[#1C1917]">In stock only</span>
        <Switch checked={inStockOnly} onCheckedChange={setInStockOnly} />
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={resetFilters}
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset All Filters
      </Button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Top Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-[#E7E0D6]">
        <div>
          <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
            Hanna&apos;s Place Fabric Vault
          </p>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#1C1917] mt-1">
            Shop Authentic Textiles
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by pattern, name, weave..."
              className="pl-9"
            />
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
            <select
              value={sort}
              onChange={(e) =>
                setSort(
                  e.target.value as
                    | "newest"
                    | "price-asc"
                    | "price-desc"
                    | "best-selling"
                )
              }
              aria-label="Sort fabrics"
              className="h-10 w-full sm:w-auto rounded-md border border-[#DFD6C9] bg-white px-2.5 sm:px-3 text-xs sm:text-sm text-[#1C1917]"
            >
              <option value="best-selling">Best Selling</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low–High</option>
              <option value="price-desc">Price: High–Low</option>
            </select>

            {/* Mobile Filters Sheet */}
            <Sheet open={filterSheetOpen} onOpenChange={setFilterSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden w-full sm:w-auto">
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <Badge
                      variant="primary"
                      className="ml-0.5 h-5 min-w-5 px-1.5 text-[10px]"
                    >
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[88vw] max-w-sm overflow-y-auto p-5 flex flex-col"
              >
                <SheetHeader className="px-0 pt-0 pb-4">
                  <SheetTitle className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-[#B45309]" />
                    Filter Fabrics
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto pr-1">
                  {FilterControls}
                </div>
                <div className="pt-4 mt-4 border-t border-[#E7E0D6]">
                  <Button
                    type="button"
                    variant="primary"
                    className="w-full"
                    onClick={() => setFilterSheetOpen(false)}
                  >
                    Show {filtered.length} Fabric{filtered.length === 1 ? "" : "s"}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Quick Category Pills on Mobile / Tablet */}
      <div className="lg:hidden flex items-center gap-2 overflow-x-auto py-3 -mx-3 px-3 border-b border-[#E7E0D6]/70">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
            category === "all"
              ? "bg-[#1C1917] text-[#FAF8F5] border-[#1C1917]"
              : "bg-white text-[#1C1917] border-[#DFD6C9]"
          }`}
        >
          All Fabrics
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.slug)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
              category === c.slug
                ? "bg-[#1C1917] text-[#FAF8F5] border-[#1C1917]"
                : "bg-white text-[#1C1917] border-[#DFD6C9]"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-5 sm:pt-8">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 rounded-xl border border-[#E7E0D6] bg-white/80 p-5">
            {FilterControls}
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-4 sm:space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
            <span>
              Showing <strong className="text-[#1C1917]">{filtered.length}</strong>{" "}
              curated textile{filtered.length === 1 ? "" : "s"}
            </span>
            {(category !== "all" || occasion !== "all" || fabricType !== "all") && (
              <div className="flex flex-wrap gap-1.5">
                {category !== "all" && <Badge variant="secondary">{category}</Badge>}
                {fabricType !== "all" && (
                  <Badge variant="secondary">{fabricType}</Badge>
                )}
                {occasion !== "all" && (
                  <Badge variant="secondary">{occasion}</Badge>
                )}
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DFD6C9] bg-white p-8 sm:p-12 text-center space-y-4">
              <p className="font-serif text-xl font-semibold text-[#1C1917]">
                No fabrics match your current filters
              </p>
              <p className="text-sm text-[#57534E] max-w-md mx-auto">
                Try broadening your price range or clearing your category filter
                to explore all wrappers.
              </p>
              <Button variant="primary" onClick={resetFilters}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
