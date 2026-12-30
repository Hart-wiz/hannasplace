import { unstable_cache } from "next/cache";
import { isSupabaseConfigured } from "@/lib/env";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  Category,
  Coupon,
  ProductImage,
  ProductVariant,
  ProductWithDetails,
  Review,
} from "@/lib/supabase/types";
import {
  DEMO_CATEGORIES,
  DEMO_COUPONS,
  DEMO_PRODUCTS,
  DEMO_REVIEWS,
} from "./demo-data";

export const CACHE_TAGS = {
  products: "products",
  categories: "categories",
  settings: "settings",
} as const;

export interface ProductFilterOptions {
  category?: string;
  fabricType?: string;
  color?: string;
  pattern?: string;
  occasion?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sort?: "newest" | "price-asc" | "price-desc" | "best-selling";
  includeInactive?: boolean;
}

async function fetchCategoriesUncached(): Promise<Category[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_CATEGORIES;
  }

  const client =
    createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!client) return DEMO_CATEGORIES;

  const { data, error } = await client
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return DEMO_CATEGORIES;
  }
  return data as Category[];
}

export const getCategories = unstable_cache(
  fetchCategoriesUncached,
  ["hannas-place-categories"],
  { revalidate: 300, tags: [CACHE_TAGS.categories] }
);

async function fetchAllProductsUncached(
  includeInactive = false
): Promise<ProductWithDetails[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_PRODUCTS;
  }

  const client =
    createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!client) return DEMO_PRODUCTS;

  let query = client
    .from("products")
    .select(
      `
      *,
      category:categories(*),
      variants:product_variants(*),
      images:product_images(*)
    `
    )
    .order("created_at", { ascending: false });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;

  if (error || !data || data.length === 0) {
    return DEMO_PRODUCTS;
  }

  return (data as unknown as ProductWithDetails[]).map((p) => ({
    ...p,
    variants: ((p.variants as ProductVariant[] | undefined) ?? []).sort(
      (a, b) => a.price_per_yard - b.price_per_yard
    ),
    images: ((p.images as ProductImage[] | undefined) ?? []).sort(
      (a, b) => a.sort_order - b.sort_order
    ),
  }));
}

export const getAllProducts = unstable_cache(
  () => fetchAllProductsUncached(false),
  ["hannas-place-products"],
  { revalidate: 120, tags: [CACHE_TAGS.products] }
);

export async function getAdminProducts(): Promise<ProductWithDetails[]> {
  return fetchAllProductsUncached(true);
}

export async function getFilteredProducts(
  filters: ProductFilterOptions = {}
): Promise<ProductWithDetails[]> {
  const products = filters.includeInactive
    ? await getAdminProducts()
    : await getAllProducts();

  let list = [...products];

  if (filters.category && filters.category !== "all") {
    const slug = filters.category.toLowerCase();
    list = list.filter((p) => p.category?.slug.toLowerCase() === slug);
  }

  if (filters.fabricType && filters.fabricType !== "all") {
    const ft = filters.fabricType.toLowerCase();
    list = list.filter((p) => p.fabric_type.toLowerCase().includes(ft));
  }

  if (filters.occasion && filters.occasion !== "all") {
    const occ = filters.occasion.toLowerCase();
    list = list.filter((p) =>
      p.occasion_tags.some((t) => t.toLowerCase().includes(occ))
    );
  }

  if (filters.color && filters.color !== "all") {
    const col = filters.color.toLowerCase();
    list = list.filter((p) =>
      p.variants.some((v) => v.name.toLowerCase().includes(col))
    );
  }

  if (filters.pattern && filters.pattern !== "all") {
    const pat = filters.pattern.toLowerCase();
    list = list.filter((p) => (p.pattern ?? "").toLowerCase().includes(pat));
  }

  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.fabric_type.toLowerCase().includes(q) ||
        (p.category?.name.toLowerCase().includes(q) ?? false) ||
        p.variants.some((v) => v.name.toLowerCase().includes(q))
    );
  }

  if (filters.minPrice !== undefined) {
    list = list.filter((p) => {
      const lowest = Math.min(...p.variants.map((v) => v.price_per_yard), Infinity);
      return lowest >= (filters.minPrice ?? 0);
    });
  }

  if (filters.maxPrice !== undefined) {
    list = list.filter((p) => {
      const lowest = Math.min(...p.variants.map((v) => v.price_per_yard), 0);
      return lowest <= (filters.maxPrice ?? Infinity);
    });
  }

  if (filters.inStockOnly) {
    list = list.filter((p) => p.variants.some((v) => v.stock_yards > 0));
  }

  switch (filters.sort) {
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
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithDetails | null> {
  const all = await getAllProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getProductById(
  id: string
): Promise<ProductWithDetails | null> {
  const all = await getAdminProducts();
  return all.find((p) => p.id === id) ?? null;
}

export async function getProductReviews(productId: string): Promise<Review[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_REVIEWS.filter((r) => r.product_id === productId);
  }
  const client =
    createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!client) return DEMO_REVIEWS.filter((r) => r.product_id === productId);

  const { data } = await client
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .eq("is_approved", true)
    .order("created_at", { ascending: false });

  return (data as Review[] | null) ?? [];
}

export async function validateCouponCode(
  code: string,
  subtotal: number
): Promise<{
  valid: boolean;
  discountAmount: number;
  coupon?: Coupon;
  message: string;
}> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, discountAmount: 0, message: "Enter a promo code." };
  }

  let coupon: Coupon | undefined;

  if (isSupabaseConfigured()) {
    const client =
      createAdminSupabaseClient() ?? (await createServerSupabaseClient());
    if (client) {
      const { data } = await client
        .from("coupons")
        .select("*")
        .eq("code", normalized)
        .eq("is_active", true)
        .maybeSingle();
      if (data) coupon = data as Coupon;
    }
  } else {
    coupon = DEMO_COUPONS.find(
      (c) => c.code === normalized && c.is_active
    );
  }

  if (!coupon) {
    return {
      valid: false,
      discountAmount: 0,
      message: "Promo code is invalid or expired.",
    };
  }

  const now = new Date();
  if (coupon.starts_at && new Date(coupon.starts_at) > now) {
    return {
      valid: false,
      discountAmount: 0,
      message: "This promo code is not active yet.",
    };
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < now) {
    return {
      valid: false,
      discountAmount: 0,
      message: "This promo code has expired.",
    };
  }
  if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) {
    return {
      valid: false,
      discountAmount: 0,
      message: "This promo code has reached its redemption limit.",
    };
  }
  if (subtotal < coupon.min_spend) {
    return {
      valid: false,
      discountAmount: 0,
      message: `Minimum order of ₦${coupon.min_spend.toLocaleString()} required for ${coupon.code}.`,
    };
  }

  let discountAmount =
    coupon.discount_type === "percentage"
      ? Math.round((subtotal * coupon.discount_value) / 100)
      : coupon.discount_value;

  if (coupon.max_discount && discountAmount > coupon.max_discount) {
    discountAmount = coupon.max_discount;
  }
  discountAmount = Math.min(discountAmount, subtotal);

  return {
    valid: true,
    discountAmount,
    coupon,
    message: `Promo ${coupon.code} applied!`,
  };
}
