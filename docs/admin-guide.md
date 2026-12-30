# Admin Guide — Hanna's Place

This guide explains how store administrators manage products, Cloudinary photography, customer orders, coupons, and live Paystack keys from `/admin`.

---

## 1. Accessing the Admin Dashboard

1. Register an account at `/auth/register` (or use your existing account).
2. In Supabase SQL Editor, grant the admin role:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'admin@hannasplace.com';
   ```
3. Sign in at `/auth/login` and navigate to `/admin` (or click the **Admin** badge in the top navigation bar).

---

## 2. Adding & Managing Fabrics (`/admin/products`)

### Uploading High-Resolution Fabric Photos (Cloudinary)
1. Click **+ Add Fabric** or edit an existing listing.
2. Under **Fabric Gallery (Cloudinary)**, drag and drop high-resolution close-up photos of the fabric weave, pattern repeat, and drape.
3. Uploads are signed server-side via `/api/cloudinary/sign` and stored automatically in your configured Cloudinary folder.
4. Use the **Left / Right arrows** to set which photo appears as the **Primary** storefront card image. Deleting an image removes it from both the product and Cloudinary.

### Configuring Yardage Pricing & Wholesale Tiers
For each colourway variant:
- **Price / Yard (₦):** Base price for a 1-yard cut.
- **Half Piece (3 yds), Full Piece (6 yds), Bundle (12 yds):** Set custom discounted bundle prices in Naira.
- **Wholesale Min Yards & Discount (%):** Automatically applied in the customer's cart when total yardage meets the threshold (e.g. 18 yards = 8% off).
- **Stock (Yards) & Low Stock Alert:** Inventory is decremented automatically in yards upon verified Paystack payment. When stock hits or falls below the threshold, an amber badge appears in Admin and an automatic low-stock alert email is sent via Resend.

### Bulk CSV Export & Import
- Click **Export CSV** to download all SKUs, yardage pricing, and current stock levels.
- Edit stock counts or prices in Excel/Google Sheets, or add new SKU rows, then click **Import CSV** to update existing SKUs and create new listings in bulk.

---

## 3. Order Fulfillment & Packing Slips (`/admin/orders`)

1. Filter orders by status (`PENDING`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`) or search by order number, email, or Paystack reference.
2. Click **Manage** on any order to inspect:
   - **Paystack Verification Badge** with timestamp.
   - **Exact Yardage Cut List** (`Total Yardage to Cut & Pack`).
3. Click **Print Packing Slip** to print a clean cut-list and receipt for your Lagos dispatch team.
4. Update the order status (e.g., `SHIPPED`), enter the courier waybill/tracking number (e.g., GIG Logistics or DHL), keep **Send Resend email update to customer** toggled on, and click **Update Order Status**.

---

## 4. Safely Switching Paystack API Keys (`/admin/settings/payment`)

You can move from Sandbox testing to Live production (or rotate compromised keys) with zero downtime:

1. Open **Admin → Payment Gateway**.
2. Select **Test Mode** or **Live Mode**.
3. Enter the matching Paystack **Public Key** (`pk_test_...` or `pk_live_...`) and **Secret Key** (`sk_test_...` or `sk_live_...`).
   - *Tip:* When updating only the Public Key or Webhook URL, leave the Secret Key field blank to retain the currently encrypted secret.
4. Click **Test Paystack Connection** to confirm Paystack accepts the credentials before saving.
5. Click **Encrypt & Save Gateway Settings**. The secret key is encrypted with AES-256-GCM before storage and immediately masked (`sk_live_****1234`).
6. Copy the displayed **Webhook URL** into your Paystack Dashboard under **Settings → API Keys & Webhooks**.
7. Verify the change in the **Gateway Security Audit Log** table at the bottom of the page.

---

## 5. Store Settings & Shipping Zones (`/admin/settings/store`)

Configure your WhatsApp concierge number, Victoria Island showroom pickup address, complimentary shipping threshold (default `₦150,000`), and per-zone shipping fees across all 36 Nigerian states + FCT.
