# AGENTS.md — Hanna's Place Engineering Guide & Work Log

This document defines the architecture, engineering rules, conventions, environment setup, database schema summary, and running work log for **Hanna's Place**, a luxury African textile & wrapper e-commerce platform.

---

## 1. Agent Working Rules & Conventions

1. **Strict TypeScript:** `strict: true` everywhere. Never use `any` unless narrowly justified and typed immediately at boundaries. Validate all untrusted inputs (API routes, Server Actions, webhooks, CSV imports) with **Zod**.
2. **Server-First Architecture (Next.js 16):**
   - Default to React Server Components (RSC). Add `"use client"` only for interactive leaves (cart drawer, zoom gallery, yardage selector, filters, forms, charts, tables).
   - Use async `params`, `searchParams`, `cookies()`, and `headers()` per Next.js 16 standards.
   - Apply tag-based cache revalidation (`revalidateTag`) on product, category, coupon, and store setting mutations.
3. **Security Invariants:**
   - **Row Level Security (RLS)** enabled on all Supabase tables; admin operations verify `profiles.role = 'admin'`.
   - **Paystack Secret Keys** are encrypted at rest in `payment_gateway_settings.encrypted_secret_key` using **AES-256-GCM** (`iv:authTag:ciphertext`) derived from `ENCRYPTION_KEY`. Raw secret keys must NEVER be returned to client components or API responses — always mask (`sk_live_****1234`).
   - **Paystack Webhooks** MUST verify `x-paystack-signature` via HMAC-SHA512 using the decrypted active secret key (with constant-time comparison).
   - **Order Fulfillment:** Never mark an order `paid` or decrement `product_variants.stock_yards` from client callbacks alone — always verify the transaction amount & status directly against Paystack's `/transaction/verify/{reference}` API on the server.
   - **Rate Limiting:** Protect auth, checkout initialization, wholesale inquiry, and contact endpoints.
4. **Textile Domain Rules:**
   - Inventory is tracked in **yards** (`stock_yards` numeric/integer).
   - Selling units:
     - `yard` = 1 yard (`price_per_yard`)
     - `half_piece` = 3 yards (`price_half_piece`, defaults to `3 * price_per_yard` if unset)
     - `full_piece` = 6 yards (`price_full_piece`, defaults to `6 * price_per_yard` if unset)
     - `bundle` = 12 yards (`price_bundle` or `2 * price_full_piece` with wholesale discount)
   - Currency: Nigerian Naira (`₦` / `NGN`), formatted via `formatNaira()`. Paystack amounts are in **kobo** (`naira * 100`).
5. **Brand Design System:**
   - Primary: Deep Terracotta (`#B45309`) / Burnished Gold (`#C26D2E`)
   - Secondary/Ink: Rich Espresso (`#1C1917`)
   - Canvas: Warm Ivory (`#FAF8F5`), Cards: Pure White (`#FFFFFF`)
   - Accents: Deep Indigo (`#1E3A5F`), Emerald (`#0F766E`)
   - Typography: *Playfair Display* (headings) + *Plus Jakarta Sans* (UI & body)
6. **Work Log Discipline:** Update Section 6 of this file after completing every phase.

---

## 2. Folder Structure

```text
├── AGENTS.md                       # Working rules, architecture summary, running work log
├── README.md                       # Setup, local dev, deployment guide
├── .env.example                    # Required environment variables template
├── docs/
│   ├── architecture.md             # Data flow, caching, encrypted gateway switcher
│   ├── admin-guide.md              # Product upload, order fulfillment, Paystack switching
│   └── api.md                      # Route Handlers & Server Actions reference
├── supabase/
│   ├── migrations/001_initial_schema.sql
│   └── seed.sql
└── src/
    ├── proxy.ts                    # Next.js 16 proxy: Supabase session refresh + /admin guard
    ├── app/
    │   ├── (storefront)/           # Customer-facing pages (Home, Shop, Product, Checkout, Account, Info)
    │   ├── admin/                  # Role-protected Admin Dashboard
    │   └── api/                    # Route Handlers (Cloudinary, Paystack, Webhooks, Admin CRUD, Search)
    ├── components/
    │   ├── ui/                     # shadcn/ui accessible primitives
    │   ├── storefront/             # Storefront UI components
    │   └── admin/                  # Admin dashboard widgets, tables, forms, charts
    ├── lib/
    │   ├── supabase/               # Browser, Server, Service-Role clients & DB types
    │   ├── data/                   # Cached query layer with graceful demo fallback
    │   ├── encryption.ts           # AES-256-GCM encryption + key masking
    │   ├── paystack.ts             # Dynamic DB-backed Paystack service + webhook HMAC
    │   ├── cloudinary.ts           # Signed upload + responsive URL helpers
    │   ├── email.ts                # Resend transactional emails
    │   ├── rate-limit.ts           # Sliding-window rate limiter
    │   ├── validations.ts          # Zod schemas
    │   ├── constants.ts            # Nigerian states/LGAs/zones, fabric metadata
    │   └── utils.ts                # cn(), formatNaira(), pricing helpers
    └── store/
        └── cart-store.ts           # Zustand persisted cart store
```

---

## 3. Environment Variables Summary

See [`.env.example`](.env.example) for the complete list:
- **App:** `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_WHATSAPP_NUMBER`
- **Supabase:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`
- **Encryption:** `ENCRYPTION_KEY` (32-byte hex string for AES-256-GCM)
- **Cloudinary:** `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_UPLOAD_FOLDER`
- **Paystack (Fallback):** `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`, `PAYSTACK_SECRET_KEY`
- **Resend:** `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_NOTIFICATION_EMAIL`

---

## 4. Database Schema Summary (Supabase PostgreSQL)

All tables have Row Level Security (RLS) enabled in `supabase/migrations/001_initial_schema.sql`:
- `profiles`: Linked to `auth.users(id)`, stores `role` (`customer` | `admin`), `full_name`, `phone`, `default_address` (JSONB).
- `categories`: Fabric categories (`slug`, `name`, `description`, `image_url`, `sort_order`).
- `products`: Core fabric catalog (`slug`, `title`, `description`, `category_id`, `fabric_type`, `origin`, `width`, `care_instructions`, `occasion_tags`, `is_featured`, `is_active`).
- `product_variants`: Color/pattern variants with unit pricing (`price_per_yard`, `price_half_piece`, `price_full_piece`, `price_bundle`, `wholesale_min_yards`, `wholesale_discount_pct`, `stock_yards`, `low_stock_threshold`, `hex_color`, `sku`).
- `product_images`: Ordered Cloudinary assets (`cloudinary_public_id`, `url`, `alt_text`, `sort_order`, optional `variant_id`).
- `orders` & `order_items`: Full order lifecycle (`pending` -> `paid` -> `processing` -> `shipped` -> `delivered` | `cancelled` | `refunded`), Nigerian delivery address, delivery method, coupon discount, yardage sold.
- `payments`: Transaction audit trail (`order_id`, `provider`, `reference`, `amount`, `status`, `raw_metadata`).
- `coupons`: Percentage/fixed discount codes with min spend, usage limits, and expiry.
- `reviews`: Verified customer ratings & comments.
- `wishlist_items`: Customer saved fabrics.
- `payment_gateway_settings`: Dynamic Paystack config (`provider`, `mode`, `public_key`, `encrypted_secret_key`, `webhook_url`, `last_webhook_at`, `is_active`, `updated_by`, `updated_at`).
- `store_settings`: Singleton store configuration (contact info, WhatsApp, shipping zones/rates by Nigerian state, social links).
- `audit_logs`: Immutable admin action log (gateway key updates, mode switches, order/product changes).
- `wholesale_inquiries` & `newsletter_subscribers`: Lead capture tables.

---

## 5. Architecture Decisions

- **Dynamic Encrypted Payment Gateway:** Paystack keys live in `payment_gateway_settings` (secret encrypted with AES-256-GCM). Server-side checkout & webhook verification fetch the active row, decrypt in memory, and fall back to env vars only if no DB row is configured.
- **Zero-Breakage Demo Fallback:** When Supabase environment variables are not configured during build or initial local preview, the read-only catalog layer falls back to a curated Hanna's Place dataset mirroring `supabase/seed.sql`.
- **Next.js 16 `proxy.ts`:** Handles Supabase SSR cookie synchronization and protects `/admin/*` at the edge before page render, complemented by server layout checks and PostgreSQL RLS.

---

## 6. Running Work Log

| Phase | Status | Completed Items | Key Files Created / Modified | Pending / Notes |
| --- | --- | --- | --- | --- |
| **Phase 1** | Completed | Scaffolded Next.js 16 (App Router, Turbopack, TS strict), Tailwind CSS v4, Hanna's Place palette & typography, shadcn/ui primitives, `.env.example`, `.gitignore` | `AGENTS.md`, `.env.example`, `.gitignore`, `package.json`, `next.config.ts`, `tsconfig.json`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui/*` | Complete |
| **Phase 2** | Completed | Authored Supabase SQL schema + RLS + seed data, AES-256-GCM encryption, dynamic Paystack & HMAC-SHA512 webhook fulfillment, Cloudinary signed uploads, Resend emails, Zod schemas, Next.js 16 `proxy.ts`, cached data layer, and all public/admin API routes | `supabase/migrations/001_initial_schema.sql`, `supabase/seed.sql`, `src/lib/*`, `src/proxy.ts`, `src/store/cart-store.ts`, `src/app/api/**` | Complete |
| **Phase 3** | Completed | Built full Customer Storefront (Editorial Home, multi-filter Shop, Product Detail with 2.15× weave zoom & Yard/Half/Full/Bundle selector + JSON-LD, Zustand Cart Drawer, Nigerian State/LGA Checkout + Paystack init, Order Confirmation + Printable Receipt, Account, Auth, Wholesale, Contact, About, FAQ, Shipping & Returns) | `src/components/storefront/*`, `src/app/(storefront)/**` | Complete |
| **Phase 4** | Completed | Built Protected Admin Dashboard (`/admin` Recharts Analytics, TanStack Products & Orders tables, Drag-and-Drop signed Cloudinary uploader, Bulk CSV export/import, Order status/email updater & printable packing slips, Customers directory, Coupons manager, AES-256-GCM encrypted Paystack Gateway Switcher + Connection Tester + Audit Log, Store Settings) | `src/components/admin/*`, `src/app/admin/**` | Complete |
| **Phase 5** | Completed | Added SEO (`src/app/sitemap.ts`, `src/app/robots.ts`, dynamic `generateMetadata`, JSON-LD `Product` schema), wrote `README.md`, `docs/architecture.md`, `docs/admin-guide.md`, `docs/api.md`, and passed `tsc --noEmit` + `next build` (42/42 routes compiled with zero errors) | `src/app/sitemap.ts`, `src/app/robots.ts`, `README.md`, `docs/*`, `AGENTS.md` | Verified & Production-Ready |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
