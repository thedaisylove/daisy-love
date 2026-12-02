-- Made by Daisy's Love — Complete Storefront & Admin Panel PostgreSQL Schema
-- Paste and run this inside Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

-- ==========================================
-- 1. PRODUCTS TABLE
-- ==========================================
create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  price numeric(10, 2) not null check (price >= 0),
  original_price numeric(10, 2),
  badge text,
  pet_for text not null default 'all' check (pet_for in ('all', 'dog', 'cat')),
  customizable boolean not null default true,
  rating numeric(3, 1) not null default 5.0,
  review_count integer not null default 0,
  sizes jsonb not null default '[]'::jsonb,
  color_options jsonb not null default '[]'::jsonb,
  image text not null,
  description text not null,
  materials text not null default '',
  lead_time text not null default 'Handcrafted in 2–3 days',
  care_note text not null default 'Spot clean gently.',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products
  for select
  to anon, authenticated
  using (is_active = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated admin can manage products" on public.products;
create policy "Authenticated admin can manage products"
  on public.products
  for all
  to authenticated
  using (true)
  with check (true);

-- ==========================================
-- 2. ORDERS TABLE
-- ==========================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text not null,
  customer_name text not null,
  phone text not null,
  address text not null,
  payment_method text not null check (payment_method in ('cod', 'bank', 'whatsapp')),
  items jsonb not null,
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  free_gift_wrap boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'crafting', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

drop policy if exists "Allow public order submission" on public.orders;
create policy "Allow public order submission"
  on public.orders
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated admin can manage orders" on public.orders;
create policy "Authenticated admin can manage orders"
  on public.orders
  for all
  to authenticated
  using (true)
  with check (true);

-- ==========================================
-- 3. NEWSLETTER SUBSCRIBERS
-- ==========================================
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "Allow public newsletter signup" on public.newsletter_subscribers;
create policy "Allow public newsletter signup"
  on public.newsletter_subscribers
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated admin can manage subscribers" on public.newsletter_subscribers;
create policy "Authenticated admin can manage subscribers"
  on public.newsletter_subscribers
  for all
  to authenticated
  using (true)
  with check (true);

-- ==========================================
-- 4. CUSTOM 3D TAG DESIGNS
-- ==========================================
create table if not exists public.custom_tag_designs (
  id uuid primary key default gen_random_uuid(),
  pet_name text not null,
  species text not null check (species in ('dog', 'cat')),
  shape text not null check (shape in ('paw', 'heart', 'bone', 'cloud')),
  color_name text not null,
  color_hex text not null,
  rim_finish text not null check (rim_finish in ('gold', 'silver')),
  created_at timestamptz not null default now()
);

alter table public.custom_tag_designs enable row level security;

drop policy if exists "Allow public custom tag log" on public.custom_tag_designs;
create policy "Allow public custom tag log"
  on public.custom_tag_designs
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated admin can view custom tags" on public.custom_tag_designs;
create policy "Authenticated admin can view custom tags"
  on public.custom_tag_designs
  for all
  to authenticated
  using (true)
  with check (true);

-- ==========================================
-- 5. STORAGE BUCKET FOR PRODUCT IMAGES
-- ==========================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'product-images');

drop policy if exists "Authenticated upload product images" on storage.objects;
create policy "Authenticated upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "Authenticated delete product images" on storage.objects;
create policy "Authenticated delete product images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images');

-- ==========================================
-- 6. EXPLICIT ROLE GRANTS (PUBLIC & ADMIN)
-- ==========================================
grant usage on schema public to anon, authenticated;

grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;

grant insert on public.orders to anon;
grant select, insert, update, delete on public.orders to authenticated;

grant insert on public.newsletter_subscribers to anon;
grant select, insert, update, delete on public.newsletter_subscribers to authenticated;

grant insert on public.custom_tag_designs to anon;
grant select, insert, update, delete on public.custom_tag_designs to authenticated;
