# API & Route Handlers Reference — Hanna's Place

All endpoints validate request payloads with **Zod** and return structured JSON responses.

---

## Public Storefront Endpoints

### `GET /api/search?q=<query>`
Returns up to 6 live search suggestions matching product titles, fabric types, patterns, or colourways.

### `POST /api/coupons/validate`
Validates a promo code against a cart subtotal.
- **Body:** `{ "code": "HANNA10", "subtotal": 85000 }`
- **Response (`200`):** `{ "valid": true, "discountAmount": 8500, "coupon": { ... }, "message": "Promo HANNA10 applied!" }`

### `POST /api/payments/initialize` *(Rate limited: 12 req/min/IP)*
Recomputes all unit prices & yardage totals server-side, verifies live stock, creates a `pending` order in Supabase, and initializes a Paystack transaction.
- **Body:** `checkoutInitializeSchema` (customer info, delivery method, Nigerian address, items array, optional couponCode).
- **Response (`200`):** `{ "orderId", "orderNumber", "reference", "authorizationUrl", "accessCode" }`

### `POST /api/payments/verify`
Verifies a Paystack payment reference directly against Paystack's API, confirms the paid amount, atomically transitions the order to `paid`, decrements variant `stock_yards`, triggers low-stock admin alerts, and sends the customer's Resend order confirmation email.
- **Body:** `{ "reference": "HP_..." }`

### `POST /api/webhooks/paystack`
CSRF-safe webhook receiver for Paystack events (`charge.success`).
- **Security:** Validates `x-paystack-signature` using HMAC-SHA512 against the active decrypted Paystack secret key via `crypto.timingSafeEqual`.
- **Side Effects:** Updates `payment_gateway_settings.last_webhook_at` and runs idempotent `finalizePaidOrder(reference)`.

### `POST /api/reviews` *(Rate limited: 6 req/min/IP)*
Creates a product review and recalculates `products.rating_avg` & `review_count`.

### `POST /api/wishlist` *(Authenticated user required)*
Toggles a product in the signed-in user's `wishlist_items`.

### `POST /api/wholesale`, `POST /api/contact`, `POST /api/newsletter` *(Rate limited)*
Captures wholesale/Aso-Ebi inquiries, customer contact messages, and newsletter subscriptions; forwards trade/contact notifications via Resend.

---

## Protected Admin Endpoints *(Require authenticated `role = 'admin'`)*

All `/api/admin/*` and `/api/cloudinary/*` endpoints verify admin authorization in both `src/proxy.ts` and `requireAdminSession()`.

### Cloudinary Media
- `POST /api/cloudinary/sign` — Generates a SHA-1 signed upload payload (`timestamp`, `signature`, `cloudName`, `apiKey`, `folder`).
- `POST /api/cloudinary/delete` — Destroys a Cloudinary asset by `publicId`.

### Products & Bulk CSV
- `GET /api/admin/products` — Lists all products (including drafts) with variants and images.
- `POST /api/admin/products` — Creates a product, colourway variants, and ordered Cloudinary images; revalidates `products` cache tag; writes `audit_logs`.
- `PATCH /api/admin/products/[id]` — Updates product metadata, upserts variants, updates image sort order, and revalidates `products`.
- `DELETE /api/admin/products/[id]` — Deletes a product and cascades variants/images.
- `GET /api/admin/products/csv` — Exports full variant inventory as a downloadable `.csv`.
- `POST /api/admin/products/csv` — Bulk imports/updates SKUs, prices, and stock yards from uploaded CSV text.

### Orders & Fulfillment
- `PATCH /api/admin/orders/[id]` — Updates `status`, `tracking_number`, and `notes`; writes `audit_logs`; optionally dispatches a Resend shipping/status email to the customer.

### Coupons
- `GET /api/admin/coupons` — Lists all coupons.
- `POST /api/admin/coupons` — Creates a percentage or fixed-amount promo code.
- `PATCH /api/admin/coupons/[id]` — Toggles coupon `is_active`.
- `DELETE /api/admin/coupons/[id]` — Deletes a coupon.

### Encrypted Payment Gateway Manager
- `GET /api/admin/payment-gateway` — Returns masked Paystack settings (`sk_live_****1234`, never raw secret) and recent security `audit_logs`.
- `POST /api/admin/payment-gateway` — Validates mode-key prefix consistency, encrypts any supplied secret key with **AES-256-GCM**, upserts `payment_gateway_settings`, and records an audit log entry.
- `POST /api/admin/payment-gateway/test` — Tests live connectivity against Paystack's API using either a candidate secret key or the currently stored decrypted key.

### Store Settings
- `GET /api/admin/store-settings` — Returns store profile and Nigerian shipping zones.
- `PATCH /api/admin/store-settings` — Updates store details, WhatsApp, and shipping rates; revalidates `settings` cache tag.
