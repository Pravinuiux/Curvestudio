-- Curve Studio — Safe Incremental Migration (002)
-- Run this AFTER 001_initial_schema.sql on existing databases without deleting data.

-- 1. Convert any legacy object-typed `specs` values to an empty JSON array
update public.products
set specs = '[]'::jsonb
where specs is null or jsonb_typeof(specs) <> 'array';

alter table public.products
  alter column specs set default '[]'::jsonb;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'products_specs_is_array'
  ) then
    alter table public.products
      add constraint products_specs_is_array check (jsonb_typeof(specs) = 'array');
  end if;
end $$;

-- 2. Add product metadata columns aligned with TypeScript Product interface
alter table public.products
  add column if not exists availability_note text,
  add column if not exists android_status text,
  add column if not exists ios_status text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'products_android_status_check'
  ) then
    alter table public.products
      add constraint products_android_status_check
      check (android_status is null or android_status in ('available', 'coming_soon', 'unavailable'));
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'products_ios_status_check'
  ) then
    alter table public.products
      add constraint products_ios_status_check
      check (ios_status is null or ios_status in ('available', 'coming_soon', 'unavailable'));
  end if;
end $$;

-- 3. Align enquiries.service_type length constraint with Express validation (120 chars)
alter table public.enquiries
  drop constraint if exists enquiries_service_type_check;

alter table public.enquiries
  add constraint enquiries_service_type_check
  check (service_type is null or char_length(service_type) <= 120);

-- 4. Persistent rate-limiting table
create table if not exists public.rate_limit_events (
  id uuid primary key default gen_random_uuid(),
  bucket_key text not null check (char_length(bucket_key) between 1 and 128),
  created_at timestamptz not null default now()
);

create index if not exists idx_rate_limit_events_bucket_created
  on public.rate_limit_events (bucket_key, created_at desc);

alter table public.rate_limit_events enable row level security;

-- 5. Defense-in-depth grants/revokes
revoke all on public.products from anon, authenticated;
revoke all on public.product_links from anon, authenticated;
revoke all on public.enquiries from anon, authenticated;
revoke all on public.rate_limit_events from anon, authenticated;

grant select on public.products to anon, authenticated;
grant select on public.product_links to anon, authenticated;

drop policy if exists "Deny public access to rate_limit_events" on public.rate_limit_events;
create policy "Deny public access to rate_limit_events"
  on public.rate_limit_events
  for all
  to anon, authenticated
  using (false)
  with check (false);
