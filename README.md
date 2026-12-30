# Hanna's Place — Modern Textile & African Wrapper E-Commerce Platform

A production-ready, luxury editorial e-commerce platform built for **Hanna's Place**, specializing in authentic African wrappers and fine textiles — Ankara, Aso-Oke, Intorica George, French & Swiss Lace, Adire, Silk, Cotton, and Bridal Couture Fabrics.

---

## Key Features

### Customer Storefront
- **Editorial Luxury UI:** Deep Terracotta (`#B45309`), Rich Espresso (`#1C1917`), Warm Ivory (`#FAF8F5`), Deep Indigo (`#1E3A5F`), and Emerald (`#0F766E`) paired with *Playfair Display* & *Plus Jakarta Sans*.
- **Textile-Specific Selling Units:** Purchase any fabric by the **Yard (1 yd)**, **Half-Piece (3 yds)**, **Full Piece (6 yds)**, or **Bundle (12 yds)** with live stock-yardage validation and automatic wholesale tier savings.
- **2.15× Fabric Weave Zoom Gallery:** Interactive hover/tap zoom lens powered by Cloudinary responsive delivery.
- **Smart Discovery (`/shop`):** Instant filtering by category, fabric weave, occasion, colourway swatch, max price/yard, and in-stock status, plus debounced live search suggestions.
- **Nigerian-First Checkout (`/checkout`):** State & LGA selectors, dynamic shipping zone calculation, Lagos showroom pickup, promo codes (`HANNA10`, `OWAMBE15K`), and **server-verified Paystack checkout**.
- **Printable Invoices & Order Tracking (`/order/[id]` & `/account`):** Live status stepper (`Pending → Paid → Processing → Shipped → Delivered`), saved addresses, and Wishlist.
- **Trade & Concierge Pages:** Wholesale / Aso-Ebi quote desk (`/wholesale`), floating WhatsApp concierge, FAQ & Yardage Guide, Shipping & Returns, About, and Contact.

### Protected Admin Dashboard (`/admin`)
- **Multi-Layer RBAC:** Enforced by Next.js 16 `proxy.ts`, server layout checks, and Supabase PostgreSQL Row Level Security (RLS).
- **Executive Analytics:** KPI cards, interactive Recharts revenue/order trend charts (`7d / 30d / 90d / 1y`), top-selling fabrics, and recent orders.
- **Inventory & Cloudinary Studio:** Sortable TanStack Table, multi-colourway variant pricing, **drag-and-drop signed Cloudinary uploader**, low-stock alerts, and **bulk CSV export/import**.
- **Order Fulfillment:** Status updates with automatic **Resend** customer email dispatch and printable packing slips.
- **Dynamic Encrypted Payment Gateway Manager (`/admin/settings/payment`):** Update Paystack Public/Secret keys and switch between **Test Mode** and **Live Mode** without redeploying. Secret keys are encrypted at rest with **AES-256-GCM**, masked in UI (`sk_live_****1234`), tested live, and tracked via an immutable security **Audit Log**.

---

## Tech Stack
- **Framework:** Next.js 16 (App Router, Turbopack, RSC, `proxy.ts`) + TypeScript (strict)
- **Styling & UI:** Tailwind CSS v4 + shadcn/ui (Radix UI) + Lucide Icons + Framer Motion
- **Database & Auth:** Supabase PostgreSQL + RLS + `@supabase/ssr`
- **Media:** Cloudinary (`cloudinary` + signed direct upload route)
- **Payments:** Paystack (server-side initialize/verify + HMAC-SHA512 webhooks)
- **State & Validation:** Zustand (persisted cart) + Zod + React Hook Form
- **Admin Data:** Recharts + TanStack Table
- **Transactional Emails:** Resend

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Generate a 32-byte AES-256-GCM encryption key for Paystack secret storage:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Paste the 64-character hex string into `ENCRYPTION_KEY` in `.env.local`.

### 3. Run Supabase Migrations & Seed Data
1. Create a new project in [Supabase](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
3. Run [`supabase/seed.sql`](supabase/seed.sql) to populate authentic African textile categories, products, variants, coupons, and default store settings.
4. Create your first user via `/auth/register`, then promote them to Admin in Supabase SQL Editor:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@example.com';
   ```

### 4. Start the Dev Server
```bash
npm run dev
```
Visit `http://localhost:3000`. *(Note: Even before Supabase credentials are entered, the storefront renders cleanly with the built-in Hanna's Place catalog preview.)*

---

## Production Deployment Guide (Vercel)

1. **Vercel Project:** Import the repository into Vercel and add all environment variables from `.env.example` (set `NEXT_PUBLIC_APP_URL=https://your-domain.com`).
2. **Supabase Auth Redirects:** In Supabase → Authentication → URL Configuration, add `https://your-domain.com/auth/callback` to Redirect URLs.
3. **Cloudinary:** Copy Cloud Name, API Key, and API Secret into Vercel env vars. Signed uploads are authorized strictly for authenticated admins via `/api/cloudinary/sign`.
4. **Paystack Webhooks:**
   - Sign in as Admin and open `/admin/settings/payment`.
   - Enter your Paystack Public & Secret keys (Test or Live), click **Test Paystack Connection**, and save.
   - Copy the **Webhook URL** (`https://your-domain.com/api/webhooks/paystack`) into Paystack Dashboard → Settings → API Keys & Webhooks.
5. **Resend:** Verify your sending domain in Resend and set `RESEND_API_KEY` and `RESEND_FROM_EMAIL`.

---

## Additional Documentation
- [`docs/architecture.md`](docs/architecture.md) — System data flow, caching, and AES-256-GCM gateway encryption
- [`docs/admin-guide.md`](docs/admin-guide.md) — Store manager handbook (products, orders, CSV, Paystack switching)
- [`docs/api.md`](docs/api.md) — Complete Route Handler reference
- [`AGENTS.md`](AGENTS.md) — Engineering conventions, schema summary, and build work log
# hannasplace
