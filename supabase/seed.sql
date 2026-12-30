-- =============================================================================
-- Hanna's Place — Seed Data (Authentic African Textiles & Wrappers)
-- =============================================================================

-- Categories
INSERT INTO public.categories (id, slug, name, description, image_url, sort_order)
VALUES
  ('11111111-1111-1111-1111-111111111101', 'ankara', 'Ankara & Wax Prints', 'Vibrant 100% cotton Dutch & Super Wax prints with crisp double-sided motifs.', '/images/fabrics/ankara-royal.svg', 1),
  ('11111111-1111-1111-1111-111111111102', 'aso-oke', 'Aso-Oke', 'Hand-loomed Yoruba ceremonial strips woven with metallic lurex and silk.', '/images/fabrics/aso-oke-gold.svg', 2),
  ('11111111-1111-1111-1111-111111111103', 'george', 'George Wrappers', 'Opulent Intorica & velvet embroidered George wrappers for royal occasions.', '/images/fabrics/george-indigo.svg', 3),
  ('11111111-1111-1111-1111-111111111104', 'lace', 'French & Swiss Lace', 'Delicate corded, sequin, and guipure laces crafted for Owambe elegance.', '/images/fabrics/lace-ivory.svg', 4),
  ('11111111-1111-1111-1111-111111111105', 'adire', 'Adire & Indigo', 'Artisanal Abeokuta resist-dyed cotton and silk textiles in rich botanical hues.', '/images/fabrics/adire-indigo.svg', 5),
  ('11111111-1111-1111-1111-111111111106', 'bridal-fabrics', 'Bridal Fabrics', 'Hand-beaded couture tulle, pearl-encrusted net lace, and duchess satin.', '/images/fabrics/bridal-champagne.svg', 6),
  ('11111111-1111-1111-1111-111111111107', 'cotton-silk', 'Plain & Patterned Cotton / Silk', 'Breathable Swiss voile, pure mulberry silk, and tailored senator brocades.', '/images/fabrics/silk-emerald.svg', 7),
  ('11111111-1111-1111-1111-111111111108', 'accessories', 'Gele & Accessories', 'Auto-gele headties, matching beaded hand fans, and metallic ipele accents.', '/images/fabrics/gele-terracotta.svg', 8)
ON CONFLICT (slug) DO NOTHING;

-- Products
INSERT INTO public.products (id, slug, title, description, category_id, fabric_type, pattern, origin, width, weight_gsm, care_instructions, occasion_tags, is_featured, sales_count, rating_avg, review_count)
VALUES
  (
    '22222222-2222-2222-2222-222222222201',
    'royal-terracotta-super-wax-ankara',
    'Royal Terracotta Super Wax Ankara',
    'Authentic double-sided 100% combed cotton Dutch Super Wax Ankara featuring intricate geometric heritage medallions in burnt terracotta, warm gold, and deep indigo. Breathable, colourfast, and effortless to tailor into statement gowns, boubous, or crisp shirts.',
    '11111111-1111-1111-1111-111111111101',
    'Dutch Wax Print',
    'Geometric Medallion',
    'Netherlands / West Africa',
    '46 inches (117 cm)',
    145,
    'Hand wash cold with mild soap. Do not bleach. Dry in shade and iron on medium heat.',
    ARRAY['Casual/Office', 'Weddings/Owambe', 'Gifts'],
    true, 148, 4.9, 34
  ),
  (
    '22222222-2222-2222-2222-222222222202',
    'isehin-gold-metallic-aso-oke',
    'Iseyin Burnished Gold Metallic Aso-Oke',
    'Hand-loomed in Iseyin by master weavers using lustrous cotton-silk blend threads accented with non-tarnish burnished gold lurex. Structured enough for sculptural gele headties yet supple for regal agbada and iro & buba ensembles.',
    '11111111-1111-1111-1111-111111111102',
    'Aso-Oke',
    'Hand-Loomed Metallic Stripe',
    'Iseyin, Oyo State, Nigeria',
    'Joined 45-inch loom panel',
    260,
    'Dry clean only to preserve metallic lurex brilliance and hand-woven tension.',
    ARRAY['Weddings/Owambe', 'Traditional Rites'],
    true, 92, 5.0, 21
  ),
  (
    '22222222-2222-2222-2222-222222222203',
    'imperial-indigo-intorica-george',
    'Imperial Indigo Embroidered Intorica George',
    'Heavyweight ceremonial Intorica George wrapper richly embroidered with antique gold zari florals and micro-sequin borders. Designed for Igbo & Niger Delta traditional marriages, chieftaincy installations, and luxury celebrations.',
    '11111111-1111-1111-1111-111111111103',
    'George',
    'Zari Floral Border',
    'India (Curated for Hanna''s Place)',
    '44 inches (112 cm)',
    290,
    'Specialist dry clean only. Store folded flat in breathable cotton garment bag.',
    ARRAY['Traditional Rites', 'Weddings/Owambe', 'Gifts'],
    true, 76, 4.9, 18
  ),
  (
    '22222222-2222-2222-2222-222222222204',
    'champagne-beaded-french-bridal-lace',
    'Champagne Hand-Beaded French Bridal Lace',
    'Couture French tulle lace adorned with hand-stitched ivory pearls, champagne bugle beads, and botanical corded embroidery. Engineered with a scalloped double-edge border for bridal reception dresses and mother-of-the-bride silhouettes.',
    '11111111-1111-1111-1111-111111111106',
    'Bridal Tulle & Beaded Lace',
    'Botanical Couture Pearl',
    'Lyon, France',
    '51 inches (130 cm)',
    210,
    'Spot clean or delicate dry clean only. Never wring or tumble dry.',
    ARRAY['Weddings/Owambe'],
    true, 64, 5.0, 15
  ),
  (
    '22222222-2222-2222-2222-222222222205',
    'abeokuta-artisan-adire-eleko-silk',
    'Abeokuta Artisan Adire Eleko on Mulberry Silk',
    'Small-batch cassava-paste resist-dyed Adire Eleko crafted by women artisans in Abeokuta on fluid 100% mulberry silk crepe. Each yard carries subtle hand-painted motifs that celebrate Yoruba visual storytelling.',
    '11111111-1111-1111-1111-111111111105',
    'Adire',
    'Hand-Painted Eleko Motif',
    'Abeokuta, Ogun State, Nigeria',
    '45 inches (114 cm)',
    120,
    'Cold gentle hand wash separately with silk wash. Steam on low heat.',
    ARRAY['Casual/Office', 'Gifts', 'Weddings/Owambe'],
    true, 118, 4.8, 29
  ),
  (
    '22222222-2222-2222-2222-222222222206',
    'emerald-swiss-voile-guipure-lace',
    'Emerald Swiss Voile & Corded Lace',
    'Ultra-breathable 100% Swiss cotton voile finished with tonal emerald corded eyelets and subtle satin sheen. Loved across Lagos and Abuja for hot-weather Owambe elegance without sacrificing structure.',
    '11111111-1111-1111-1111-111111111104',
    'Swiss Voile Lace',
    'Corded Eyelet Floral',
    'St. Gallen, Switzerland',
    '50 inches (127 cm)',
    165,
    'Hand wash cold or dry clean. Warm steam iron on reverse.',
    ARRAY['Weddings/Owambe', 'Traditional Rites'],
    true, 105, 4.9, 24
  ),
  (
    '22222222-2222-2222-2222-222222222207',
    'ivory-palace-jacquard-brocade',
    'Ivory Palace Silk-Cotton Jacquard Brocade',
    'Woven-in damask lustre brocade with crisp drape and breathable cotton backing. Tailors impeccably for men''s senator kaftans, ceremonial agbadas, and structured contemporary women''s suits.',
    '11111111-1111-1111-1111-111111111107',
    'Brocade & Jacquard',
    'Royal Damask Weave',
    'Austria / Italy',
    '58 inches (147 cm)',
    220,
    'Dry clean recommended for crisp sheen. Press with damp cloth.',
    ARRAY['Casual/Office', 'Traditional Rites', 'Gifts'],
    false, 83, 4.7, 14
  ),
  (
    '22222222-2222-2222-2222-222222222208',
    'sunset-coral-metallic-auto-gele-set',
    'Sunset Terracotta Sego & Beaded Gele Bundle',
    'Pre-pleated luxury metallic Sego headtie paired with matching 2-yard ipele shoulder drape and crystal-accented accents. Effortless 60-second styling for Owambe guests and bridal parties.',
    '11111111-1111-1111-1111-111111111108',
    'Aso-Oke',
    'Pleated Metallic Rib',
    'Lagos, Nigeria',
    'Standard Headtie + Ipele',
    240,
    'Wipe gently with damp cloth. Store upright to keep pleated silhouette.',
    ARRAY['Weddings/Owambe', 'Gifts'],
    false, 57, 4.8, 12
  )
ON CONFLICT (slug) DO NOTHING;

-- Product Variants
INSERT INTO public.product_variants (product_id, name, sku, hex_color, price_per_yard, price_half_piece, price_full_piece, price_bundle, wholesale_min_yards, wholesale_discount_pct, stock_yards, low_stock_threshold)
VALUES
  ('22222222-2222-2222-2222-222222222201', 'Terracotta & Indigo', 'HP-ANK-001-TER', '#B45309', 5500, 15500, 29500, 56000, 18, 8.00, 120, 18),
  ('22222222-2222-2222-2222-222222222201', 'Emerald & Ochre', 'HP-ANK-001-EMR', '#0F766E', 5500, 15500, 29500, 56000, 18, 8.00, 66, 18),
  ('22222222-2222-2222-2222-222222222202', 'Burnished Gold', 'HP-ASO-002-GLD', '#C26D2E', 18000, 52000, 98000, 185000, 18, 10.00, 48, 12),
  ('22222222-2222-2222-2222-222222222202', 'Ivory & Champagne', 'HP-ASO-002-IVR', '#D6C7B2', 18000, 52000, 98000, 185000, 18, 10.00, 9, 12),
  ('22222222-2222-2222-2222-222222222203', 'Imperial Indigo & Gold', 'HP-GEO-003-IND', '#1E3A5F', 24000, 70000, 135000, 255000, 18, 8.00, 36, 12),
  ('22222222-2222-2222-2222-222222222203', 'Royal Wine & Gold', 'HP-GEO-003-WIN', '#7F1D1D', 24000, 70000, 135000, 255000, 18, 8.00, 24, 12),
  ('22222222-2222-2222-2222-222222222204', 'Champagne Pearl', 'HP-BRD-004-CHP', '#E5D3B3', 32000, 92000, 178000, 340000, 12, 7.00, 30, 10),
  ('22222222-2222-2222-2222-222222222205', 'Deep Indigo & Chalk', 'HP-ADR-005-IND', '#1E3A5F', 9500, 27500, 52000, 98000, 18, 10.00, 84, 15),
  ('22222222-2222-2222-2222-222222222205', 'Earth Terracotta', 'HP-ADR-005-TER', '#9A3412', 9500, 27500, 52000, 98000, 18, 10.00, 42, 15),
  ('22222222-2222-2222-2222-222222222206', 'Deep Emerald', 'HP-LAC-006-EMR', '#0F766E', 16500, 48000, 92000, 175000, 18, 8.00, 54, 12),
  ('22222222-2222-2222-2222-222222222207', 'Warm Ivory', 'HP-BRC-007-IVR', '#EFE7DA', 11000, 32000, 60000, 112000, 18, 8.00, 72, 15),
  ('22222222-2222-2222-2222-222222222208', 'Terracotta Gold', 'HP-GEL-008-TER', '#C26D2E', 14000, 38000, 72000, 136000, 12, 10.00, 25, 8)
ON CONFLICT (sku) DO NOTHING;

-- Product Images
INSERT INTO public.product_images (product_id, cloudinary_public_id, url, alt_text, sort_order)
VALUES
  ('22222222-2222-2222-2222-222222222201', 'demo/ankara-royal', '/images/fabrics/ankara-royal.svg', 'Royal Terracotta Super Wax Ankara close-up weave', 0),
  ('22222222-2222-2222-2222-222222222202', 'demo/aso-oke-gold', '/images/fabrics/aso-oke-gold.svg', 'Iseyin Burnished Gold Metallic Aso-Oke loom texture', 0),
  ('22222222-2222-2222-2222-222222222203', 'demo/george-indigo', '/images/fabrics/george-indigo.svg', 'Imperial Indigo Embroidered Intorica George wrapper', 0),
  ('22222222-2222-2222-2222-222222222204', 'demo/bridal-champagne', '/images/fabrics/bridal-champagne.svg', 'Champagne Hand-Beaded French Bridal Lace detail', 0),
  ('22222222-2222-2222-2222-222222222205', 'demo/adire-indigo', '/images/fabrics/adire-indigo.svg', 'Abeokuta Artisan Adire Eleko on Mulberry Silk', 0),
  ('22222222-2222-2222-2222-222222222206', 'demo/lace-ivory', '/images/fabrics/lace-ivory.svg', 'Emerald Swiss Voile and Corded Lace motif', 0),
  ('22222222-2222-2222-2222-222222222207', 'demo/silk-emerald', '/images/fabrics/silk-emerald.svg', 'Ivory Palace Silk-Cotton Jacquard Brocade', 0),
  ('22222222-2222-2222-2222-222222222208', 'demo/gele-terracotta', '/images/fabrics/gele-terracotta.svg', 'Sunset Terracotta Sego and Beaded Gele set', 0);

-- Sample Coupons
INSERT INTO public.coupons (code, description, discount_type, discount_value, min_spend, max_discount, usage_limit, is_active)
VALUES
  ('HANNA10', '10% off your first wrapper order above ₦40,000', 'percentage', 10, 40000, 25000, 500, true),
  ('OWAMBE15K', '₦15,000 off orders above ₦150,000 for Aso-Ebi & Events', 'fixed', 15000, 150000, NULL, 200, true)
ON CONFLICT (code) DO NOTHING;

-- Default Store Settings
INSERT INTO public.store_settings (store_name, tagline, contact_email, support_phone, whatsapp_number, showroom_address, free_shipping_threshold, shipping_zones, social_links)
VALUES (
  'Hanna''s Place',
  'Luxury African Wrappers, Ankara, Aso-Oke, George & Fine Textiles',
  'hello@hannasplace.com',
  '+234 801 234 5678',
  '2348012345678',
  '14 Adeola Odeku Street, Victoria Island, Lagos, Nigeria',
  150000,
  '[
    {"zone": "Lagos Metro", "states": ["Lagos"], "fee": 3500, "eta": "1–2 business days"},
    {"zone": "South-West", "states": ["Ogun", "Oyo", "Osun", "Ondo", "Ekiti"], "fee": 5500, "eta": "2–3 business days"},
    {"zone": "FCT & North-Central", "states": ["FCT Abuja", "Kwara", "Kogi", "Niger", "Nasarawa", "Benue", "Plateau"], "fee": 6500, "eta": "2–4 business days"},
    {"zone": "South-South & South-East", "states": ["Rivers", "Delta", "Edo", "Akwa Ibom", "Cross River", "Bayelsa", "Anambra", "Enugu", "Imo", "Abia", "Ebonyi"], "fee": 6500, "eta": "2–4 business days"},
    {"zone": "Northern States", "states": ["Kano", "Kaduna", "Katsina", "Sokoto", "Zamfara", "Kebbi", "Jigawa", "Bauchi", "Gombe", "Borno", "Yobe", "Adamawa", "Taraba"], "fee": 7500, "eta": "3–5 business days"}
  ]'::jsonb,
  '{"instagram": "https://instagram.com/hannasplace", "facebook": "https://facebook.com/hannasplace", "pinterest": "https://pinterest.com/hannasplace"}'::jsonb
)
ON CONFLICT DO NOTHING;

-- Default Paystack Gateway Row (empty keys until configured in Admin > Payment Settings)
INSERT INTO public.payment_gateway_settings (provider, mode, public_key, encrypted_secret_key, webhook_url, is_active)
VALUES ('paystack', 'test', '', '', '/api/webhooks/paystack', true)
ON CONFLICT (provider) DO NOTHING;
