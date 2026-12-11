-- RoomFinder schema
-- Display-only boarding house directory for New Visayas, Panabo City.
-- Roles: public renters (no account), owners (manage their own listings), admins (moderate everything).

create extension if not exists "pgcrypto";

-- ───────────────────────────── Types ─────────────────────────────
create type public.user_role as enum ('owner', 'admin');
create type public.listing_status as enum ('pending', 'approved', 'rejected', 'archived');
create type public.report_status as enum ('open', 'resolved', 'dismissed');

-- ───────────────────────────── Profiles ─────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  role public.user_role not null default 'owner',
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'phone'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ───────────────────────────── Reference data ─────────────────────────────
create table public.amenities (
  id smallint generated always as identity primary key,
  name text not null unique,
  icon text not null default 'sparkles',
  created_at timestamptz not null default now()
);

-- Fixed landmarks used for "distance to" filtering (no live geolocation).
create table public.landmarks (
  id smallint generated always as identity primary key,
  name text not null unique,
  short_name text not null,
  lat double precision not null,
  lng double precision not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- ───────────────────────────── Boarding houses ─────────────────────────────
create table public.boarding_houses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  slug text not null unique,
  name text not null check (char_length(name) between 3 and 80),
  tagline text check (char_length(tagline) <= 120),
  description text not null default '',
  purok text not null,
  street text,
  landmark_note text,
  lat double precision not null,
  lng double precision not null,
  price_min integer not null check (price_min >= 0),
  price_max integer not null,
  room_types text[] not null default '{}',
  total_rooms smallint check (total_rooms >= 0),
  vacancies smallint check (vacancies >= 0),
  gender_policy text not null default 'mixed' check (gender_policy in ('mixed', 'female', 'male')),
  curfew text,
  contact_name text not null,
  contact_phone text not null,
  contact_facebook text,
  status public.listing_status not null default 'pending',
  rejection_reason text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint price_range check (price_max >= price_min),
  constraint within_new_visayas check (lat between 7.28 and 7.34 and lng between 125.64 and 125.70)
);

create index boarding_houses_status_idx on public.boarding_houses (status);
create index boarding_houses_owner_idx on public.boarding_houses (owner_id);

create table public.boarding_house_amenities (
  boarding_house_id uuid not null references public.boarding_houses (id) on delete cascade,
  amenity_id smallint not null references public.amenities (id) on delete cascade,
  primary key (boarding_house_id, amenity_id)
);

create table public.boarding_house_images (
  id uuid primary key default gen_random_uuid(),
  boarding_house_id uuid not null references public.boarding_houses (id) on delete cascade,
  -- Either a path inside the `listing-images` storage bucket or an absolute URL.
  path text not null,
  position smallint not null default 0,
  created_at timestamptz not null default now()
);

create index boarding_house_images_bh_idx on public.boarding_house_images (boarding_house_id, position);

-- Renters can flag outdated or fake entries (keeps listings accurate).
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  boarding_house_id uuid not null references public.boarding_houses (id) on delete cascade,
  reason text not null check (reason in ('outdated', 'wrong_location', 'wrong_price', 'fake', 'other')),
  details text check (char_length(details) <= 1000),
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- ───────────────────────────── Triggers ─────────────────────────────
create or replace function public.guard_listing_changes()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  new.updated_at := now();

  -- Trusted server-side contexts (migrations, seed, service role) skip the owner rules.
  if auth.role() is null or auth.role() = 'service_role' then
    if new.status = 'approved' and new.approved_at is null then
      new.approved_at := now();
    end if;
    return new;
  end if;

  if public.is_admin() then
    if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then
      new.approved_at := now();
      new.rejection_reason := null;
    end if;
    return new;
  end if;

  -- Owners: may only create pending listings, and any edit sends an approved/rejected
  -- listing back to review. They may archive (hide) their own listing.
  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.owner_id := auth.uid();
  else
    new.owner_id := old.owner_id;
    if new.status = 'archived' then
      null;
    else
      new.status := 'pending';
    end if;
    new.approved_at := old.approved_at;
  end if;
  new.rejection_reason := case when new.status = 'pending' then null else old.rejection_reason end;
  return new;
end;
$$;

create trigger boarding_houses_guard
  before insert or update on public.boarding_houses
  for each row execute function public.guard_listing_changes();

create or replace function public.guard_profile_changes()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if auth.role() is not null and auth.role() <> 'service_role' and not public.is_admin() then
    new.role := old.role;
    new.is_verified := old.is_verified;
  end if;
  return new;
end;
$$;

create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.guard_profile_changes();

-- ───────────────────────────── Row level security ─────────────────────────────
alter table public.profiles enable row level security;
alter table public.amenities enable row level security;
alter table public.landmarks enable row level security;
alter table public.boarding_houses enable row level security;
alter table public.boarding_house_amenities enable row level security;
alter table public.boarding_house_images enable row level security;
alter table public.reports enable row level security;

-- Profiles
create policy "Profiles: read own or admin" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
create policy "Profiles: update own or admin" on public.profiles
  for update to authenticated using (id = (select auth.uid()) or (select public.is_admin()));

-- Reference data: public read, admin write
create policy "Amenities: public read" on public.amenities for select using (true);
create policy "Amenities: admin write" on public.amenities for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Landmarks: public read" on public.landmarks for select using (true);
create policy "Landmarks: admin write" on public.landmarks for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Boarding houses
create policy "Listings: public reads approved" on public.boarding_houses
  for select using (status = 'approved');
create policy "Listings: owners read own" on public.boarding_houses
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "Listings: admins read all" on public.boarding_houses
  for select to authenticated using ((select public.is_admin()));
create policy "Listings: owners create" on public.boarding_houses
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Listings: owners update own" on public.boarding_houses
  for update to authenticated using (owner_id = (select auth.uid()) or (select public.is_admin()));
create policy "Listings: owners or admins delete" on public.boarding_houses
  for delete to authenticated using (owner_id = (select auth.uid()) or (select public.is_admin()));

-- Helper: can the current user see / edit this listing?
create or replace function public.can_edit_listing(bh uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.boarding_houses where id = bh and owner_id = auth.uid()
  );
$$;

create or replace function public.listing_is_public(bh uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (select 1 from public.boarding_houses where id = bh and status = 'approved');
$$;

create policy "Listing amenities: read" on public.boarding_house_amenities
  for select using (public.listing_is_public(boarding_house_id) or public.can_edit_listing(boarding_house_id));
create policy "Listing amenities: write" on public.boarding_house_amenities
  for all to authenticated
  using (public.can_edit_listing(boarding_house_id))
  with check (public.can_edit_listing(boarding_house_id));

create policy "Listing images: read" on public.boarding_house_images
  for select using (public.listing_is_public(boarding_house_id) or public.can_edit_listing(boarding_house_id));
create policy "Listing images: write" on public.boarding_house_images
  for all to authenticated
  using (public.can_edit_listing(boarding_house_id))
  with check (public.can_edit_listing(boarding_house_id));

-- Reports: anyone can file one against a public listing; only admins read/manage
create policy "Reports: anyone files" on public.reports
  for insert with check (status = 'open' and public.listing_is_public(boarding_house_id));
create policy "Reports: admins read" on public.reports
  for select to authenticated using ((select public.is_admin()));
create policy "Reports: admins update" on public.reports
  for update to authenticated using ((select public.is_admin()));
create policy "Reports: admins delete" on public.reports
  for delete to authenticated using ((select public.is_admin()));

-- ───────────────────────────── Storage ─────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-images', 'listing-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

-- Files live at `<user id>/<listing id>/<file>`; users manage only their own folder.
create policy "Listing images: public read" on storage.objects
  for select using (bucket_id = 'listing-images');
create policy "Listing images: owners upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'listing-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Listing images: owners delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'listing-images' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));
