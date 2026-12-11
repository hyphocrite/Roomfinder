-- Security hardening. Owners hold the public API key and can call the database directly,
-- so these rules live here rather than only in the server actions.

-- ───────────── Listing photos: only this listing's uploads or bundled sample images ─────────────
-- Allowed paths:
--   <any user id>/<this listing id>/<file>   (the storage folder the listing form uploads to)
--   /seed/<file>                             (sample photos shipped with the app)
-- Blocks outside URLs (tracking pixels, oversized or unmoderated files) and other listings' files.
create or replace function public.guard_listing_image()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if auth.role() is null or auth.role() = 'service_role' then
    return new;
  end if;
  if new.path ~ '^/seed/[A-Za-z0-9._-]+$' then
    return new;
  end if;
  if new.path ~* ('^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/'
                  || new.boarding_house_id::text || '/[A-Za-z0-9._-]+$')
     and position('..' in new.path) = 0 then
    return new;
  end if;
  raise exception 'photo_path_not_allowed: %', new.path using errcode = 'check_violation';
end;
$$;

drop trigger if exists boarding_house_images_guard on public.boarding_house_images;
create trigger boarding_house_images_guard
  before insert or update on public.boarding_house_images
  for each row execute function public.guard_listing_image();

-- ───────────── Reports: anyone can file, but not flood ─────────────
-- At most 5 reports per listing and 200 in total per hour from the public API.
create index if not exists reports_bh_created_idx on public.reports (boarding_house_id, created_at);
create index if not exists reports_created_idx on public.reports (created_at);

create or replace function public.guard_report_insert()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if auth.role() is null or auth.role() = 'service_role' or public.is_admin() then
    return new;
  end if;
  new.status := 'open';
  new.resolved_at := null;
  new.created_at := now();
  if (select count(*) from public.reports
      where boarding_house_id = new.boarding_house_id and created_at > now() - interval '1 hour') >= 5
     or (select count(*) from public.reports where created_at > now() - interval '1 hour') >= 200 then
    raise exception 'too_many_reports' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists reports_guard on public.reports;
create trigger reports_guard
  before insert on public.reports
  for each row execute function public.guard_report_insert();
