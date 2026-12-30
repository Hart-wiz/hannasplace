import type { OrderStatus, SellingUnit, ShippingZone } from "@/lib/constants";

export type UserRole = "customer" | "admin";

export interface Address {
  street: string;
  city: string;
  lga: string;
  state: string;
  landmark?: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  default_address: Partial<Address> | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  sku: string;
  hex_color: string;
  price_per_yard: number;
  price_half_piece: number | null;
  price_full_piece: number | null;
  price_bundle: number | null;
  wholesale_min_yards: number;
  wholesale_discount_pct: number;
  stock_yards: number;
  low_stock_threshold: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  variant_id: string | null;
  cloudinary_public_id: string;
  url: string;
  alt_text: string;
  sort_order: number;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  category_id: string | null;
  fabric_type: string;
  pattern: string | null;
  origin: string;
  width: string;
  weight_gsm: number | null;
  care_instructions: string | null;
  occasion_tags: string[];
  is_featured: boolean;
  is_active: boolean;
  sales_count: number;
  rating_avg: number;
  review_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProductWithDetails extends Product {
  category: Category | null;
  variants: ProductVariant[];
  images: ProductImage[];
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string | null;
  author_name: string;
  rating: number;
  title: string | null;
  comment: string;
  is_verified_purchase: boolean;
  is_approved: boolean;
  created_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_spend: number;
  max_discount: number | null;
  usage_limit: number | null;
  usage_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_title: string;
  variant_name: string;
  sku: string;
  selling_unit: SellingUnit;
  yards_per_unit: number;
  quantity: number;
  total_yards: number;
  unit_price: number;
  line_total: number;
  image_url: string | null;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_method: "doorstep" | "pickup";
  delivery_address: Partial<Address>;
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  total_amount: number;
  coupon_code: string | null;
  status: OrderStatus;
  payment_reference: string | null;
  payment_verified_at: string | null;
  tracking_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
}

export interface PaymentGatewaySettingsSafe {
  id?: string;
  provider: string;
  mode: "test" | "live";
  public_key: string;
  masked_secret_key: string;
  has_secret_key: boolean;
  webhook_url: string;
  last_webhook_at: string | null;
  is_active: boolean;
  updated_at: string | null;
}

export interface StoreSettings {
  id?: string;
  store_name: string;
  tagline: string;
  contact_email: string;
  support_phone: string;
  whatsapp_number: string;
  showroom_address: string;
  free_shipping_threshold: number;
  shipping_zones: ShippingZone[];
  social_links: {
    instagram?: string;
    facebook?: string;
    pinterest?: string;
    tiktok?: string;
  };
  updated_at?: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}
