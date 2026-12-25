-- =========================================================================
-- Hayaas Jewellery Collection — Complete Supabase Postgres Schema & Seed
-- Tagline: Style • Elegance • Everyday Luxury
-- =========================================================================

create table if not exists categories (
  id serial primary key,
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order integer default 0
);

create table if not exists brands (
  id serial primary key,
  name text not null,
  slug text not null unique,
  description text,
  origin_note text,
  image_url text,
  sort_order integer default 0
);

create table if not exists products (
  id serial primary key,
  name text not null,
  slug text not null unique,
  category_id integer references categories(id) on delete set null,
  brand_id integer references brands(id) on delete set null,
  price numeric not null,
  compare_at_price numeric,
  sku text,
  stock integer not null default 0,
  material text,
  plating text,
  dimensions text,
  care_instructions text,
  description text,
  images jsonb not null default '[]'::jsonb,
  is_featured boolean default false,
  is_new boolean default false,
  is_bestseller boolean default false,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists profiles (
  id uuid primary key,
  email text,
  full_name text,
  phone text,
  address text,
  city text,
  province text,
  role text default 'customer',
  created_at timestamptz default now()
);

create table if not exists cart_items (
  id serial primary key,
  user_id text not null,
  product_id integer references products(id) on delete cascade,
  quantity integer not null default 1,
  created_at timestamptz default now()
);

create table if not exists wishlist_items (
  id serial primary key,
  user_id text not null,
  product_id integer references products(id) on delete cascade,
  created_at timestamptz default now()
);

create table if not exists discount_codes (
  id serial primary key,
  code text not null unique,
  type text not null,
  value numeric not null,
  min_order numeric default 0,
  max_uses integer,
  used_count integer default 0,
  is_active boolean default true,
  expires_at timestamptz
);

create table if not exists store_settings (
  id serial primary key,
  key text not null unique,
  value jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists orders (
  id serial primary key,
  order_number text not null unique,
  user_id text,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  city text not null,
  province text not null,
  postal_code text,
  payment_method text not null,
  payment_status text default 'pending',
  status text default 'pending',
  tracking_number text,
  courier text,
  subtotal numeric not null,
  discount_code text,
  discount_amount numeric default 0,
  shipping_fee numeric default 0,
  total numeric not null,
  notes text,
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists newsletter_subscribers (
  id serial primary key,
  email text not null unique,
  created_at timestamptz default now()
);

create table if not exists contact_messages (
  id serial primary key,
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  status text default 'new',
  created_at timestamptz default now()
);

-- =========================================================================
-- Seed Categories
-- =========================================================================
insert into categories (name, slug, description, image_url, sort_order) values
  ('Necklaces', 'necklaces', 'Delicate chains, freshwater pearl drops, and layered silhouettes for everyday poise.', '/images/cat-necklaces.webp', 1),
  ('Earrings', 'earrings', 'Sculpted hoops, luminous baroque pearl drops, and refined studs.', '/images/cat-earrings.webp', 2),
  ('Bracelets', 'bracelets', 'Polished cuffs, interlocking link chains, and understated tennis bracelets.', '/images/cat-bracelets.webp', 3),
  ('Rings', 'rings', 'Stackable bands, braided dome rings, and modern solitaire statements.', '/images/cat-rings.webp', 4),
  ('Accessories', 'accessories', 'Elevated hair claws, pearl pins, and velvet keepsake travel boxes.', '/images/cat-accessories.webp', 5)
on conflict (slug) do nothing;

-- =========================================================================
-- Seed Curated Brands (with transparent independent sourcing notes)
-- =========================================================================
insert into brands (name, slug, description, origin_note, image_url, sort_order) values
  ('Hayaas Signature', 'hayaas-signature', 'Our house curation of quiet everyday luxury essentials in warm champagne gold.', 'Curated exclusively for Hayaas Jewellery Collection.', '/images/brand-story.webp', 1),
  ('H&M Edit', 'hm', 'Minimalist Scandinavian-inspired fashion pieces selected for effortless daily styling.', 'Independently sourced genuine H&M fashion jewellery. Hayaas is not an official partner or affiliate of H&M.', '/images/cat-earrings.webp', 2),
  ('Zara Edit', 'zara', 'Architectural gold forms, sculptural drops, and contemporary runway-inspired accents.', 'Independently sourced genuine Zara fashion jewellery. Hayaas is not an official partner or affiliate of Zara.', '/images/cat-bracelets.webp', 3),
  ('Mango Edit', 'mango', 'Warm Mediterranean tones, freshwater pearl textures, and timeless feminine detailing.', 'Independently sourced genuine Mango fashion jewellery. Hayaas is not an official partner or affiliate of Mango.', '/images/cat-necklaces.webp', 4)
on conflict (slug) do nothing;

-- =========================================================================
-- Seed Store Settings
-- =========================================================================
insert into store_settings (key, value) values
  ('shipping_config', '{
    "standard_fee": 250,
    "express_fee": 500,
    "free_shipping_threshold": 5000,
    "cod_fee": 0,
    "estimated_days_major": "2–4 business days",
    "estimated_days_other": "4–6 business days",
    "announcement": "Discover Your Everyday Elegance  |  Delivery Across Pakistan"
  }'::jsonb),
  ('brand_contact', '{
    "whatsapp_number": "923222295508",
    "instagram_handle": "@hayaasjewellerycollection",
    "instagram_url": "https://www.instagram.com/hayaasjewellerycollection/",
    "email": "concierge@hayaas.pk",
    "phone_display": "03222295508",
    "studio_hours": "Mon – Sat, 10:00 AM – 8:00 PM PKT",
    "bank_name": "Meezan Bank Limited",
    "account_title": "Hayaas Jewellery Collection",
    "account_number": "0214-0105928371",
    "iban": "PK42MEZN0002140105928371"
  }'::jsonb)
on conflict (key) do nothing;

-- =========================================================================
-- Seed Discount Codes
-- =========================================================================
insert into discount_codes (code, type, value, min_order, max_uses, used_count, is_active) values
  ('HAYAAS10', 'percentage', 10, 0, 500, 12, true),
  ('EID500', 'fixed', 500, 4500, 200, 8, true),
  ('WELCOME15', 'percentage', 15, 6000, 100, 3, true)
on conflict (code) do nothing;

-- =========================================================================
-- Seed 16 Curated Jewellery Products (PKR)
-- =========================================================================
insert into products (name, slug, category_id, brand_id, price, compare_at_price, sku, stock, material, plating, dimensions, description, images, is_featured, is_new, is_bestseller, is_active)
select
  p.name, p.slug, c.id, b.id, p.price, p.compare_at_price, p.sku, p.stock, p.material, p.plating, p.dimensions, p.description, p.images, p.is_featured, p.is_new, p.is_bestseller, true
from (values
  ('Celeste Layered Pearl Necklace', 'celeste-layered-pearl-necklace', 'necklaces', 'mango', 3850, 4500, 'HY-NK-101', 14, 'Brass / Freshwater Pearl', '18k Champagne Gold Plated', '40 cm + 5 cm extender', 'A feather-light double chain featuring delicate beaded stations and a luminous teardrop pearl pendant designed to sit gracefully along the collarbone.', '["/images/cat-necklaces.webp","/images/ig-lifestyle-2.webp"]'::jsonb, true, true, true),
  ('Aurelia Flat Herringbone Chain', 'aurelia-flat-herringbone-chain', 'necklaces', 'zara', 3450, null, 'HY-NK-102', 9, '316L Stainless Steel', '18k Gold PVD Finish', '42 cm + 5 cm extender', 'Liquid-smooth flat snake links that catch warm light with every movement. Tarnish-resistant finish crafted for effortless solo wear or layering.', '["/images/prod-herringbone-necklace.webp","/images/ig-lifestyle-2.webp"]'::jsonb, true, false, true),
  ('Solstice Medallion Coin Pendant', 'solstice-medallion-coin-pendant', 'necklaces', 'hayaas-signature', 2950, 3400, 'HY-NK-103', 18, 'Recycled Brass', 'Muted Gold Satin Finish', '45 cm chain · 16 mm coin', 'An heirloom-inspired hammered medallion suspended on a refined cable chain—bringing understated warmth to silk shirts and neutral kurtas alike.', '["/images/prod-coin-necklace.webp","/images/brand-story.webp"]'::jsonb, true, false, false),
  ('Sereia Pearl Choker Necklace', 'sereia-pearl-choker-necklace', 'necklaces', 'mango', 4200, null, 'HY-NK-104', 5, 'Stainless Steel / Baroque Pearl', '18k Gold Plated', '36 cm + 6 cm extender', 'Delicate freshwater seed pearls paired with sleek champagne gold spacers for evening dinners and festive celebrations.', '["/images/prod-pearl-choker.webp"]'::jsonb, false, true, false),
  ('Lumiere Baroque Pearl Drops', 'lumiere-baroque-pearl-drops', 'earrings', 'mango', 2850, 3300, 'HY-ER-201', 12, 'Stainless Steel / Natural Pearl', '18k Champagne Gold Plated', '28 mm drop length', 'Organic baroque pearls suspended from polished hinged huggie hoops. Removable drops let you style them two ways.', '["/images/prod-pearl-drops.webp","/images/cat-earrings.webp"]'::jsonb, true, true, true),
  ('Sculpted Teardrop Gold Studs', 'sculpted-teardrop-gold-studs', 'earrings', 'zara', 2450, null, 'HY-ER-202', 20, 'Hollow Light Alloy', 'High-Polish Gold Tone', '24 mm × 14 mm', 'Feather-light sculptural teardrop studs offering bold editorial presence without weighing on the lobe.', '["/images/prod-teardrop-earrings.webp","/images/hero-editorial.webp"]'::jsonb, true, false, true),
  ('Twisted Champagne Hoop Duo', 'twisted-champagne-hoop-duo', 'earrings', 'hm', 2250, 2650, 'HY-ER-203', 4, 'Nickel-Free Brass', '18k Gold Plated', '20 mm diameter', 'Curated pair of sculpted twisted hoops that transition smoothly from workday meetings to weekend brunches.', '["/images/cat-earrings.webp"]'::jsonb, false, false, true),
  ('Etoile CZ Tennis Bracelet', 'etoile-cz-tennis-bracelet', 'bracelets', 'hayaas-signature', 4650, 5200, 'HY-BR-301', 7, 'Brass / AAA Cubic Zirconia', '18k Champagne Gold Vermeil', '17 cm + 2.5 cm extender', 'A whisper-fine ribbon of bezel-set sparkling stones delivering timeless bridal and festive elegance at an everyday price.', '["/images/prod-tennis-bracelet.webp","/images/ig-lifestyle-1.webp"]'::jsonb, true, true, true),
  ('Atelier Molten Open Cuff', 'atelier-molten-open-cuff', 'bracelets', 'zara', 3250, null, 'HY-BR-302', 11, 'Artisan Brass', 'Mirror Gold Finish', 'Adjustable · 58 mm inner', 'Architectural open cuff bracelet inspired by liquid gold curves—designed to slip effortlessly over bare wrists or fine knitwear.', '["/images/prod-molten-cuff.webp","/images/cat-bracelets.webp"]'::jsonb, true, false, false),
  ('Double-Link Chain Bracelet', 'double-link-chain-bracelet', 'bracelets', 'hm', 2150, null, 'HY-BR-303', 16, 'Stainless Steel', '18k Gold PVD Finish', '18 cm adjustable', 'Minimal interlocking oval links finished with a refined lobster clasp for subtle wrist stacking.', '["/images/prod-link-bracelet.webp","/images/cat-bracelets.webp"]'::jsonb, false, false, false),
  ('Noor Emerald-Cut Solitaire Ring', 'noor-emerald-cut-solitaire-ring', 'rings', 'hayaas-signature', 2650, 3100, 'HY-RG-401', 9, '316L Steel / Faceted Crystal', '18k Champagne Gold Plated', 'Sizes 6, 7, 8 (US)', 'Crisp architectural emerald-cut crystal set low on a sleek golden band for quiet everyday radiance.', '["/images/prod-solitaire-ring.webp","/images/cat-rings.webp"]'::jsonb, true, true, true),
  ('Brioche Croissant Dome Ring', 'brioche-croissant-dome-ring', 'rings', 'hm', 1950, null, 'HY-RG-402', 15, 'Stainless Steel', '18k Gold Plated', 'Adjustable band', 'Softly braided dome silhouette paired effortlessly with smooth minimalist stacking bands.', '["/images/prod-croissant-ring.webp","/images/ig-lifestyle-1.webp"]'::jsonb, false, false, true),
  ('Pearl & Dome Stacking Trio', 'pearl-dome-stacking-trio', 'rings', 'mango', 3100, 3600, 'HY-RG-403', 3, 'Brass / Freshwater Pearl', '18k Gold Plated', 'Set of 3 rings', 'Curated trio combining a classic dome band, delicate pearl accent ring, and textured minimal band.', '["/images/cat-rings.webp","/images/brand-story.webp"]'::jsonb, false, true, false),
  ('Tortoise & Gold Hair Claw Set', 'tortoise-gold-hair-claw-set', 'accessories', 'zara', 1850, null, 'HY-AC-501', 22, 'Cellulose Acetate / Alloy', 'Champagne Gold Trim', '8.5 cm claw + 2 pins', 'An elevated neutral hair claw clip accompanied by two freshwater pearl slide pins for effortless updos.', '["/images/prod-hair-claw.webp","/images/cat-accessories.webp"]'::jsonb, false, true, false),
  ('Sand Suede Travel Jewellery Box', 'sand-suede-travel-jewellery-box', 'accessories', 'hayaas-signature', 3600, 4200, 'HY-AC-502', 8, 'Vegan Suede / Velvet Lining', 'Brushed Gold Zip', '10 × 10 × 5 cm', 'Compact keepsake organizer with dedicated ring rolls, earring tabs, and necklace hooks—perfect for destination weddings and gifting.', '["/images/prod-jewellery-box.webp","/images/brand-story.webp"]'::jsonb, false, false, true),
  ('Ribbon Charm & Ear Cuff Set', 'ribbon-charm-ear-cuff-set', 'accessories', 'hm', 1750, null, 'HY-AC-503', 0, 'Satin Silk / Plated Brass', 'Warm Gold Finish', 'Universal fit', 'Minimalist ivory silk hair ribbon paired with a sculpted no-piercing gold ear cuff.', '["/images/cat-accessories.webp"]'::jsonb, false, false, false)
) as p(name, slug, cat_slug, brand_slug, price, compare_at_price, sku, stock, material, plating, dimensions, description, images, is_featured, is_new, is_bestseller)
join categories c on c.slug = p.cat_slug
join brands b on b.slug = p.brand_slug
on conflict (slug) do nothing;

-- =========================================================================
-- Sample Order (for tracking & admin preview)
-- =========================================================================
insert into orders (order_number, customer_name, customer_email, customer_phone, shipping_address, city, province, payment_method, payment_status, status, courier, tracking_number, subtotal, discount_code, discount_amount, shipping_fee, total, items)
values (
  'HY-2026-1042',
  'Sana Tariq',
  'sana@hayaas.pk',
  '0321-4890213',
  'House 18-B, Street 4, Block K, Gulberg II',
  'Lahore',
  'Punjab',
  'cod',
  'pending',
  'shipped',
  'TCS Express',
  'TCS-78452019',
  6700,
  'HAYAAS10',
  670,
  0,
  6030,
  '[{"product_id":1,"name":"Celeste Layered Pearl Necklace","sku":"HY-NK-101","price":3850,"quantity":1,"line_total":3850,"image":"/images/cat-necklaces.webp"},{"product_id":5,"name":"Lumiere Baroque Pearl Drops","sku":"HY-ER-201","price":2850,"quantity":1,"line_total":2850,"image":"/images/prod-pearl-drops.webp"}]'::jsonb
)
on conflict (order_number) do nothing;
