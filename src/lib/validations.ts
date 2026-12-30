import { z } from "zod";

export const sellingUnitSchema = z.enum([
  "yard",
  "half_piece",
  "full_piece",
  "bundle",
]);

export const addressSchema = z.object({
  street: z.string().min(4, "Please enter a street address"),
  city: z.string().min(2, "Please enter your city"),
  lga: z.string().min(2, "Please select or enter your LGA"),
  state: z.string().min(2, "Please select a Nigerian state"),
  landmark: z.string().optional().default(""),
});

export const cartItemPayloadSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  sellingUnit: sellingUnitSchema,
  quantity: z.number().int().min(1).max(100),
});

export const checkoutInitializeSchema = z.object({
  customerName: z.string().min(2, "Full name is required"),
  customerEmail: z.string().email("Valid email is required"),
  customerPhone: z.string().min(7, "Valid Nigerian phone number is required"),
  deliveryMethod: z.enum(["doorstep", "pickup"]),
  deliveryAddress: z
    .object({
      street: z.string().optional().default(""),
      city: z.string().optional().default(""),
      lga: z.string().optional().default(""),
      state: z.string().optional().default("Lagos"),
      landmark: z.string().optional().default(""),
    })
    .optional(),
  couponCode: z.string().trim().optional().nullable(),
  notes: z.string().max(500).optional().default(""),
  items: z.array(cartItemPayloadSchema).min(1, "Your cart is empty"),
});

export const variantInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Variant name is required"),
  sku: z.string().min(2, "SKU is required"),
  hex_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color"),
  price_per_yard: z.coerce.number().int().min(100),
  price_half_piece: z.coerce.number().int().min(100).optional().nullable(),
  price_full_piece: z.coerce.number().int().min(100).optional().nullable(),
  price_bundle: z.coerce.number().int().min(100).optional().nullable(),
  wholesale_min_yards: z.coerce.number().int().min(6).default(18),
  wholesale_discount_pct: z.coerce.number().min(0).max(50).default(5),
  stock_yards: z.coerce.number().int().min(0),
  low_stock_threshold: z.coerce.number().int().min(1).default(12),
  is_active: z.boolean().default(true),
});

export const productImageInputSchema = z.object({
  cloudinary_public_id: z.string().min(1),
  url: z.string().min(1),
  alt_text: z.string().default(""),
  sort_order: z.number().int().min(0).default(0),
  variant_id: z.string().nullable().optional(),
});

export const productUpsertSchema = z.object({
  title: z.string().min(3, "Product title must be at least 3 characters"),
  slug: z.string().min(2).optional(),
  description: z.string().min(15, "Provide a rich fabric description"),
  category_id: z.string().nullable().optional(),
  fabric_type: z.string().min(2, "Fabric type is required"),
  pattern: z.string().optional().nullable(),
  origin: z.string().min(2).default("Nigeria"),
  width: z.string().min(2).default("45 inches (114 cm)"),
  weight_gsm: z.coerce.number().int().min(20).max(1000).optional().nullable(),
  care_instructions: z.string().optional().nullable(),
  occasion_tags: z.array(z.string()).default([]),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  variants: z.array(variantInputSchema).min(1, "Add at least one color/pattern variant"),
  images: z.array(productImageInputSchema).default([]),
});

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(32)
    .transform((v) => v.toUpperCase()),
  description: z.string().max(200).optional().nullable(),
  discount_type: z.enum(["percentage", "fixed"]),
  discount_value: z.coerce.number().int().min(1),
  min_spend: z.coerce.number().int().min(0).default(0),
  max_discount: z.coerce.number().int().min(1).optional().nullable(),
  usage_limit: z.coerce.number().int().min(1).optional().nullable(),
  expires_at: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    "pending",
    "paid",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
    "refunded",
  ]),
  tracking_number: z.string().max(120).optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
  notifyCustomer: z.boolean().default(true),
});

export const paymentGatewayUpdateSchema = z.object({
  provider: z.literal("paystack").default("paystack"),
  mode: z.enum(["test", "live"]),
  public_key: z
    .string()
    .trim()
    .min(8, "Paystack public key is required")
    .refine(
      (v) => v.startsWith("pk_test_") || v.startsWith("pk_live_"),
      "Public key must start with pk_test_ or pk_live_"
    ),
  secret_key: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || v.startsWith("sk_test_") || v.startsWith("sk_live_"),
      "Secret key must start with sk_test_ or sk_live_"
    ),
  webhook_url: z.string().trim().min(1),
  is_active: z.boolean().default(true),
});

export const storeSettingsSchema = z.object({
  store_name: z.string().min(2),
  tagline: z.string().min(4),
  contact_email: z.string().email(),
  support_phone: z.string().min(7),
  whatsapp_number: z.string().min(7),
  showroom_address: z.string().min(5),
  free_shipping_threshold: z.coerce.number().int().min(0),
  shipping_zones: z.array(
    z.object({
      zone: z.string().min(2),
      states: z.array(z.string()),
      fee: z.coerce.number().int().min(0),
      eta: z.string().min(2),
    })
  ),
  social_links: z.object({
    instagram: z.string().optional().default(""),
    facebook: z.string().optional().default(""),
    pinterest: z.string().optional().default(""),
    tiktok: z.string().optional().default(""),
  }),
});

export const wholesaleInquirySchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  businessName: z.string().optional().default(""),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(7, "Phone number is required"),
  state: z.string().min(2, "Please select your state"),
  fabricInterest: z.string().min(3, "Specify fabric types needed"),
  estimatedYards: z.coerce.number().int().min(12, "Wholesale minimum is 12 yards"),
  eventDate: z.string().optional().default(""),
  notes: z.string().max(1000).optional().default(""),
});

export const contactFormSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional().default(""),
  subject: z.string().min(3, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters").max(2000),
});

export const reviewCreateSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().min(2),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().max(100).optional().default(""),
  comment: z.string().min(8, "Please share a few words about the fabric").max(1000),
});
