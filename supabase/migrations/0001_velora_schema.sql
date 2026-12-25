-- VELORA COLLECTION — Supabase PostgreSQL Schema
-- All destinations, properties, and availability data are fictional concept records.

create extension if not exists "pgcrypto";

-- Helper function for updated_at timestamps
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default '',
  phone text,
  country text,
  preferred_currency text not null default 'USD',
  newsletter_opt_in boolean not null default false,
  contact_preference text not null default 'email' check (contact_preference in ('email', 'phone', 'concierge')),
  dietary_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 2. admin_users
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('super_admin', 'manager', 'editor')),
  created_at timestamptz not null default timezone('utc', now())
);

-- Helper function to check admin access in RLS
create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- 3. destinations
create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  region_label text not null,
  concept_note text not null default 'Fictional concept sanctuary',
  coordinates_lat double precision not null,
  coordinates_lng double precision not null,
  climate text not null,
  best_season text not null,
  elevation_or_setting text not null,
  headline text not null,
  short_description text not null,
  editorial_body text not null,
  hero_image text not null,
  secondary_image text not null,
  property_types text[] not null default '{}',
  highlights text[] not null default '{}',
  is_featured boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4. properties
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations(id) on delete cascade,
  slug text unique not null,
  name text not null,
  property_type text not null,
  tagline text not null,
  description text not null,
  architect_credit text not null,
  suite_count int not null default 1,
  hero_image text not null,
  has_3d_model boolean not null default true,
  status text not null default 'concept_preview' check (status in ('concept_preview', 'active', 'seasonal', 'private')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 5. property_images
create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  url text not null,
  alt text not null,
  caption text,
  sort_order int not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

-- 6. room_types
create table if not exists public.room_types (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  destination_id uuid not null references public.destinations(id) on delete cascade,
  slug text unique not null,
  name text not null,
  category text not null check (category in ('villa', 'suite', 'residence', 'pavilion')),
  tagline text not null,
  editorial_description text not null,
  max_guests int not null check (max_guests > 0),
  bedrooms int not null check (bedrooms > 0),
  bathrooms int not null check (bathrooms > 0),
  area_sqm int not null check (area_sqm > 0),
  view_type text not null,
  base_nightly_usd numeric(10, 2) not null check (base_nightly_usd >= 0),
  hero_image text not null,
  gallery text[] not null default '{}',
  is_signature boolean not null default false,
  is_demo_inventory boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 7. room_amenities
create table if not exists public.room_amenities (
  id uuid primary key default gen_random_uuid(),
  room_type_id uuid not null references public.room_types(id) on delete cascade,
  label text not null,
  category text not null default 'sanctuary' check (category in ('sanctuary', 'architecture', 'wellness', 'service', 'dining')),
  sort_order int not null default 0
);

-- 8. rate_plans
create table if not exists public.rate_plans (
  id uuid primary key default gen_random_uuid(),
  room_type_id uuid not null references public.room_types(id) on delete cascade,
  name text not null,
  code text not null,
  description text not null,
  price_multiplier numeric(5, 3) not null default 1.000,
  includes_breakfast boolean not null default true,
  includes_transfers boolean not null default false,
  cancellation_policy text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

-- 9. availability
create table if not exists public.availability (
  id uuid primary key default gen_random_uuid(),
  room_type_id uuid not null references public.room_types(id) on delete cascade,
  stay_date date not null,
  units_total int not null default 2 check (units_total >= 0),
  units_reserved int not null default 0 check (units_reserved >= 0),
  is_blocked boolean not null default false,
  override_nightly_usd numeric(10, 2),
  is_simulated boolean not null default true,
  unique (room_type_id, stay_date)
);

-- 10. bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  destination_id uuid not null references public.destinations(id),
  property_id uuid not null references public.properties(id),
  room_type_id uuid not null references public.room_types(id),
  rate_plan_id uuid references public.rate_plans(id),
  check_in date not null,
  check_out date not null,
  nights int not null check (nights > 0),
  guests int not null check (guests > 0),
  primary_guest_name text not null,
  primary_guest_email text not null,
  primary_guest_phone text,
  special_requests text,
  estimated_subtotal_usd numeric(12, 2) not null,
  estimated_taxes_usd numeric(12, 2) not null,
  estimated_total_usd numeric(12, 2) not null,
  currency text not null default 'USD',
  pricing_type text not null default 'estimated' check (pricing_type in ('estimated', 'confirmed')),
  status text not null default 'pending_request' check (status in ('demo_request', 'pending_request', 'confirmed', 'cancellation_requested', 'cancelled')),
  is_demo_record boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint bookings_dates_valid check (check_out > check_in)
);

-- 11. booking_guests
create table if not exists public.booking_guests (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  full_name text not null,
  guest_type text not null default 'adult' check (guest_type in ('adult', 'child')),
  notes text
);

-- 12. booking_requests (modifications, cancellation requests, concierge notes)
create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  request_type text not null check (request_type in ('cancellation', 'modification', 'arrival', 'dining', 'spa', 'transfer')),
  message text not null,
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'declined')),
  created_at timestamptz not null default timezone('utc', now())
);

-- 13. experiences
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid references public.destinations(id) on delete set null,
  slug text unique not null,
  title text not null,
  category text not null check (category in ('spa', 'dining', 'private', 'nature', 'architecture', 'wellness')),
  duration text not null,
  excerpt text not null,
  editorial_body text not null,
  hero_image text not null,
  price_from_usd numeric(10, 2),
  is_featured boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 14. experience_images
create table if not exists public.experience_images (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid not null references public.experiences(id) on delete cascade,
  url text not null,
  alt text not null,
  sort_order int not null default 0
);

-- 15. journal_articles
create table if not exists public.journal_articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  author text not null,
  read_time text not null,
  published_at date not null,
  excerpt text not null,
  body_paragraphs text[] not null default '{}',
  hero_image text not null,
  is_featured boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 16. enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  destination_slug text,
  enquiry_type text not null default 'general' check (enquiry_type in ('general', 'private_buyout', 'wedding', 'press', 'wellness', 'bespoke')),
  preferred_dates text,
  guests int,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'replied', 'archived')),
  created_at timestamptz not null default timezone('utc', now())
);

-- Indexes
create index if not exists idx_properties_destination on public.properties(destination_id);
create index if not exists idx_room_types_property on public.room_types(property_id);
create index if not exists idx_room_types_destination on public.room_types(destination_id);
create index if not exists idx_availability_room_date on public.availability(room_type_id, stay_date);
create index if not exists idx_bookings_user on public.bookings(user_id);
create index if not exists idx_bookings_dates on public.bookings(check_in, check_out);
create index if not exists idx_experiences_category on public.experiences(category);

-- Triggers
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles for each row execute function public.handle_updated_at();
drop trigger if exists trg_destinations_updated_at on public.destinations;
create trigger trg_destinations_updated_at before update on public.destinations for each row execute function public.handle_updated_at();
drop trigger if exists trg_properties_updated_at on public.properties;
create trigger trg_properties_updated_at before update on public.properties for each row execute function public.handle_updated_at();
drop trigger if exists trg_room_types_updated_at on public.room_types;
create trigger trg_room_types_updated_at before update on public.room_types for each row execute function public.handle_updated_at();
drop trigger if exists trg_bookings_updated_at on public.bookings;
create trigger trg_bookings_updated_at before update on public.bookings for each row execute function public.handle_updated_at();
drop trigger if exists trg_experiences_updated_at on public.experiences;
create trigger trg_experiences_updated_at before update on public.experiences for each row execute function public.handle_updated_at();
drop trigger if exists trg_journal_updated_at on public.journal_articles;
create trigger trg_journal_updated_at before update on public.journal_articles for each row execute function public.handle_updated_at();

-- Enable Row Level Security on every table
alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;
alter table public.destinations enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.room_types enable row level security;
alter table public.room_amenities enable row level security;
alter table public.rate_plans enable row level security;
alter table public.availability enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_guests enable row level security;
alter table public.booking_requests enable row level security;
alter table public.experiences enable row level security;
alter table public.experience_images enable row level security;
alter table public.journal_articles enable row level security;
alter table public.enquiries enable row level security;

-- Public read policies for editorial catalog
create policy "public read destinations" on public.destinations for select using (true);
create policy "public read properties" on public.properties for select using (true);
create policy "public read property_images" on public.property_images for select using (true);
create policy "public read room_types" on public.room_types for select using (true);
create policy "public read room_amenities" on public.room_amenities for select using (true);
create policy "public read rate_plans" on public.rate_plans for select using (is_active = true);
create policy "public read availability" on public.availability for select using (true);
create policy "public read experiences" on public.experiences for select using (true);
create policy "public read experience_images" on public.experience_images for select using (true);
create policy "public read journal_articles" on public.journal_articles for select using (true);

-- Profiles: owners & admins
create policy "users read own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id or public.is_admin());

-- Bookings: authenticated owners & admins; public insert via API route (validated server-side)
create policy "users read own bookings" on public.bookings for select using (auth.uid() = user_id or public.is_admin());
create policy "authenticated insert booking" on public.bookings for insert with check (auth.uid() = user_id or user_id is null);
create policy "admins manage bookings" on public.bookings for update using (public.is_admin());
create policy "admins delete bookings" on public.bookings for delete using (public.is_admin());

create policy "users read own booking_guests" on public.booking_guests for select using (
  exists (select 1 from public.bookings b where b.id = booking_id and (b.user_id = auth.uid() or public.is_admin()))
);
create policy "insert booking_guests" on public.booking_guests for insert with check (
  exists (select 1 from public.bookings b where b.id = booking_id and (b.user_id = auth.uid() or b.user_id is null or public.is_admin()))
);

create policy "users read own booking_requests" on public.booking_requests for select using (auth.uid() = user_id or public.is_admin());
create policy "users insert own booking_requests" on public.booking_requests for insert with check (
  exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = auth.uid())
);
create policy "admins manage booking_requests" on public.booking_requests for all using (public.is_admin());

-- Enquiries: public submission, admin read/update
create policy "public submit enquiries" on public.enquiries for insert with check (true);
create policy "admins manage enquiries" on public.enquiries for all using (public.is_admin());

-- Admin-only writes on catalog tables
create policy "admins manage destinations" on public.destinations for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage properties" on public.properties for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage property_images" on public.property_images for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage room_types" on public.room_types for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage room_amenities" on public.room_amenities for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage rate_plans" on public.rate_plans for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage availability" on public.availability for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage experiences" on public.experiences for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage experience_images" on public.experience_images for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage journal_articles" on public.journal_articles for all using (public.is_admin()) with check (public.is_admin());
create policy "admins read admin_users" on public.admin_users for select using (public.is_admin() or user_id = auth.uid());
