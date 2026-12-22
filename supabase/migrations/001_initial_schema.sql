-- Curve Studio — Initial PostgreSQL / Supabase Migration
-- Creates products, product_links, enquiries, and rate_limit_events tables
-- with indexes, validation constraints, updated_at trigger, RLS, and strict grants.

create extension if not exists pgcrypto;

-- 1. Products table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 140),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category text not null check (category in ('websites', 'mobile-apps', 'books', 'printables')),
  short_description text not null check (char_length(trim(short_description)) between 5 and 260),
  description text not null,
  price numeric(12, 2) check (price is null or price >= 0),
  currency text not null default 'INR' check (char_length(currency) = 3),
  status text not null default 'draft' check (status in ('draft', 'published', 'coming_soon', 'archived')),
  featured boolean not null default false,
  is_sample boolean not null default false,
  image_url text check (image_url is null or image_url ~* '^https://'),
  gallery_urls text[] not null default '{}',
  features text[] not null default '{}',
  specs jsonb not null default '[]'::jsonb check (jsonb_typeof(specs) = 'array'),
  availability_note text check (availability_note is null or char_length(availability_note) <= 320),
  android_status text check (android_status is null or android_status in ('available', 'coming_soon', 'unavailable')),
  ios_status text check (ios_status is null or ios_status in ('available', 'coming_soon', 'unavailable')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category_status on public.products (category, status);
create index if not exists idx_products_featured_status on public.products (featured, status) where featured = true;
create index if not exists idx_products_sort_order on public.products (sort_order, created_at desc);

-- 2. Product Links table
create table if not exists public.product_links (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  action_type text not null check (
    action_type in (
      'live_demo',
      'android_download',
      'ios_download',
      'digital_edition',
      'physical_edition',
      'digital_download'
    )
  ),
  label text not null check (char_length(trim(label)) between 2 and 80),
  url text not null check (url ~* '^https://'),
  platform text not null check (
    platform in ('web', 'android', 'ios', 'creatly', 'amazon')
  ),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_links_product_id on public.product_links (product_id) where is_active = true;

-- 3. Enquiries table (aligned with Express validation: service_type <= 120)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  enquiry_type text not null check (enquiry_type in ('website_purchase', 'project_enquiry')),
  name text not null check (char_length(trim(name)) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (phone is null or char_length(phone) <= 40),
  business_name text check (business_name is null or char_length(business_name) <= 140),
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text check (product_name_snapshot is null or char_length(product_name_snapshot) <= 140),
  service_type text check (service_type is null or char_length(service_type) <= 120),
  budget text check (budget is null or char_length(budget) <= 80),
  message text check (message is null or char_length(trim(message)) <= 3000),
  status text not null default 'new' check (status in ('new', 'reviewing', 'replied', 'closed')),
  email_notified boolean not null default false,
  created_at timestamptz not null default now(),
  constraint chk_enquiries_message_by_type check (
    enquiry_type = 'project_enquiry'
    or (message is not null and char_length(trim(message)) >= 5)
  )
);

create index if not exists idx_enquiries_created_at on public.enquiries (created_at desc);
create index if not exists idx_enquiries_product_id on public.enquiries (product_id);
create index if not exists idx_enquiries_status on public.enquiries (status);

-- 4. Persistent rate-limiting table (stores salted SHA-256 key hashes, never raw IPs)
create table if not exists public.rate_limit_events (
  id uuid primary key default gen_random_uuid(),
  bucket_key text not null check (char_length(bucket_key) between 1 and 128),
  created_at timestamptz not null default now()
);

create index if not exists idx_rate_limit_events_bucket_created
  on public.rate_limit_events (bucket_key, created_at desc);

-- Keep products.updated_at automatically synced
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.product_links enable row level security;
alter table public.enquiries enable row level security;
alter table public.rate_limit_events enable row level security;

-- Explicit table grants & revokes (defense-in-depth alongside RLS)
revoke all on public.products from anon, authenticated;
revoke all on public.product_links from anon, authenticated;
revoke all on public.enquiries from anon, authenticated;
revoke all on public.rate_limit_events from anon, authenticated;

grant select on public.products to anon, authenticated;
grant select on public.product_links to anon, authenticated;

-- Public read access strictly to published/coming_soon products
drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
  on public.products
  for select
  to anon, authenticated
  using (status in ('published', 'coming_soon'));

-- Public read access strictly to active links belonging to published/coming_soon products
drop policy if exists "Public can read active product links" on public.product_links;
create policy "Public can read active product links"
  on public.product_links
  for select
  to anon, authenticated
  using (
    is_active = true
    and exists (
      select 1 from public.products p
      where p.id = product_links.product_id
        and p.status in ('published', 'coming_soon')
    )
  );

-- Visitors CANNOT read, insert, update, or delete enquiries or rate-limit records.
-- All writes occur exclusively through Express using SUPABASE_SERVICE_ROLE_KEY.
drop policy if exists "Deny public access to enquiries" on public.enquiries;
create policy "Deny public access to enquiries"
  on public.enquiries
  for all
  to anon, authenticated
  using (false)
  with check (false);

drop policy if exists "Deny public access to rate_limit_events" on public.rate_limit_events;
create policy "Deny public access to rate_limit_events"
  on public.rate_limit_events
  for all
  to anon, authenticated
  using (false)
  with check (false);
