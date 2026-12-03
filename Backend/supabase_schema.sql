-- ChargeStore Supabase (PostgreSQL) Schema
-- Run this SQL in your Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

-- 1. Users table
create table if not exists public.users (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    email text not null unique,
    password text not null,
    phone text,
    is_phone_verified boolean not null default false,
    phone_verification_code text default '',
    phone_verification_attempts integer not null default 0,
    phone_verification_expires timestamptz,
    phone_resend_count integer not null default 0,
    phone_resend_window_start timestamptz,
    role text not null default 'user' check (role in ('user', 'admin')),
    is_blacklisted boolean not null default false,
    blacklist_reason text default '',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_users_email on public.users (email);
create index if not exists idx_users_phone on public.users (phone);

-- 2. Products table
create table if not exists public.products (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    category text not null,
    spec text default '',
    price numeric(12, 2) not null check (price >= 0),
    badge text,
    image text default '',
    in_stock boolean not null default true,
    rating numeric(3, 1) not null default 5.0,
    reviews_count integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_price on public.products (price);

-- 3. Product Reviews table
create table if not exists public.product_reviews (
    id uuid primary key default gen_random_uuid(),
    product_id uuid not null references public.products(id) on delete cascade,
    user_name text not null,
    rating integer not null check (rating >= 1 and rating <= 5),
    comment text not null,
    created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product_id on public.product_reviews (product_id);

-- 4. Promocodes table
create table if not exists public.promocodes (
    id uuid primary key default gen_random_uuid(),
    code text not null unique,
    type text not null default 'percent' check (type in ('percent', 'fixed')),
    value numeric(12, 2) not null check (value >= 1),
    min_order_amount numeric(12, 2) not null default 0,
    is_active boolean not null default true,
    expires_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 5. Orders table
create table if not exists public.orders (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete set null,
    total_price numeric(12, 2) not null check (total_price >= 0),
    discount_amount numeric(12, 2) not null default 0,
    delivery_fee numeric(12, 2) not null default 0,
    delivery_type text not null default 'standard' check (delivery_type in ('standard', 'express')),
    final_price numeric(12, 2) not null default 0,
    promo_code text,
    customer_name text not null,
    customer_email text default '',
    customer_phone text not null,
    shipping_address text default '',
    payment_method text not null default 'cash' check (payment_method in ('cash', 'click', 'payme', 'card', 'installment')),
    installment_months integer,
    installment_monthly_price numeric(12, 2),
    gps_lat double precision,
    gps_lng double precision,
    warranty_code text,
    telegram_user_id text,
    telegram_username text,
    telegram_first_name text,
    status text not null default 'new' check (status in ('new', 'processing', 'shipped', 'completed', 'cancelled')),
    status_note text default '',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_orders_phone on public.orders (customer_phone);
create index if not exists idx_orders_user_id on public.orders (user_id);
create index if not exists idx_orders_status on public.orders (status);

-- 6. Order Items table
create table if not exists public.order_items (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    product_id uuid references public.products(id) on delete set null,
    title text not null,
    price numeric(12, 2) not null check (price >= 0),
    quantity integer not null default 1 check (quantity >= 1),
    image text default ''
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

-- Auto-update updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at before update on public.users for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at before update on public.products for each row execute function public.set_updated_at();

drop trigger if exists trg_promocodes_updated_at on public.promocodes;
create trigger trg_promocodes_updated_at before update on public.promocodes for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at before update on public.orders for each row execute function public.set_updated_at();

-- Default promocodes
insert into public.promocodes (code, type, value, min_order_amount, is_active)
values
    ('CHARGE10', 'percent', 10, 50000, true),
    ('YANGI2026', 'percent', 15, 100000, true),
    ('BEPUL25', 'fixed', 25000, 150000, true)
on conflict (code) do nothing;
