-- Made by Daisy's Love — Supabase PostgreSQL Schema & RLS Policies
-- Paste and run this once inside Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

-- 1. Orders table (COD, Bank Transfer, and WhatsApp order logs)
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
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

drop policy if exists "Allow public order submission" on public.orders;
create policy "Allow public order submission"
  on public.orders
  for insert
  to anon, authenticated
  with check (true);

-- 2. Newsletter subscribers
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

-- 3. Custom 3D Pet Name Tag configurations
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
