# Architecture Guide — Hanna's Place

## 1. High-Level System Overview

Hanna's Place uses a **Server-First Next.js 16 App Router** architecture backed by **Supabase PostgreSQL**, **Cloudinary**, **Paystack**, and **Resend**.

```text
Browser (Storefront / Admin)
  │
  ├── Next.js 16 Proxy (src/proxy.ts)
  │     ├── Refreshes @supabase/ssr auth cookies
  │     └── Enforces profiles.role = 'admin' on /admin/* and /api/admin/*
  │
  ├── React Server Components (RSC)
  │     ├── Reads catalog & store settings via unstable_cache + tags
  │     └── Revalidated via revalidateTag('products' | 'categories' | 'settings', 'max')
  │
  ├── Route Handlers (/api/*)
  │     ├── Zod request validation + sliding-window rate limiting
  │     ├── Paystack initialize/verify + HMAC-SHA512 webhook fulfillment
  │     ├── Cloudinary SHA-1 signed upload parameters (admin-only)
  │     └── Admin CRUD + immutable audit_logs
  │
  └── Supabase PostgreSQL (RLS enforced on every table)
```

---

## 2. Textile Inventory & Yardage Pricing Model

Unlike single-unit SKU stores, African wrappers are sold by continuous length:
- **Inventory Source of Truth:** `product_variants.stock_yards` (integer yards).
- **Selling Units:**
  - `yard` = 1 yard (`price_per_yard`)
  - `half_piece` = 3 yards (`price_half_piece`)
  - `full_piece` = 6 yards (`price_full_piece`)
  - `bundle` = 12 yards (`price_bundle`)
- **Wholesale Tiering:** When `total_yards >= wholesale_min_yards`, `calculateLineTotal()` automatically applies `wholesale_discount_pct` on both client previews and server-side checkout calculation.
- **Race-Safe Stock Decrement:** Upon verified payment, `finalizePaidOrder()` transitions `orders.status` conditionally (`WHERE status = 'pending'`), preventing double decrements when both the redirect callback and Paystack webhook arrive concurrently, then executes the PostgreSQL RPC `decrement_variant_stock(p_variant_id, p_yards)`.

---

## 3. Caching & Revalidation Strategy

| Data Domain | Cache Function | Cache Tag | Revalidated On |
| --- | --- | --- | --- |
| Active Catalog | `getAllProducts()` (`revalidate: 120s`) | `products` | Product create/update/delete, CSV import, verified order stock decrement, review creation |
| Categories | `getCategories()` (`revalidate: 300s`) | `categories` | Category mutations |
| Store Settings | `getStoreSettings()` (`revalidate: 300s`) | `settings` | Admin Store Settings save |
| Admin Tables & Payment Config | Dynamic (`no-store`) | — | Always fresh |

---

## 4. Dynamic AES-256-GCM Encrypted Payment Gateway Switcher

Admins can rotate Paystack credentials or switch between **Test Mode** and **Live Mode** from `/admin/settings/payment` without redeploying:

1. **Encryption at Rest (`src/lib/encryption.ts`):**
   - Master key loaded from server-only `ENCRYPTION_KEY` (32 bytes).
   - Each secret key is encrypted with AES-256-GCM using a fresh 96-bit random IV and stored as `v1:<ivHex>:<authTagHex>:<cipherHex>` in `payment_gateway_settings.encrypted_secret_key`.
2. **Zero Client Exposure:**
   - The `payment_gateway_settings` table is protected by strict admin-only RLS.
   - `getSafePaymentGatewaySettings()` decrypts solely to compute a masked preview (`sk_live_****1234`) and never serializes plaintext secrets to React props or JSON responses.
3. **Runtime Resolution (`src/lib/paystack.ts`):**
   - Checkout initialization (`/api/payments/initialize`), verification (`/api/payments/verify`), and webhook signature checking (`/api/webhooks/paystack`) read the active DB row, decrypt the secret in memory, and fall back to environment variables only if no DB row exists.
4. **Mode-Prefix Safety Guard:**
   - API validation prevents saving a `pk_test_`/`sk_test_` key while `mode = 'live'` (and vice versa).
5. **Audit Trail:**
   - Every key update writes an immutable entry to `audit_logs` capturing `actor_id`, `actor_email`, `ip_address`, mode, and whether the secret key was rotated.

---

## 5. Security Controls Summary

- **Supabase RLS:** Enabled on all 16 tables with a `SECURITY DEFINER` `public.is_admin()` helper.
- **Paystack Webhooks:** Raw body verified against `x-paystack-signature` using HMAC-SHA512 and `crypto.timingSafeEqual`.
- **Rate Limiting:** Sliding-window limiter (`src/lib/rate-limit.ts`) protects checkout initialization, wholesale inquiries, contact messages, newsletter signups, and reviews.
- **HTTP Headers:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` configured in `next.config.ts`.
