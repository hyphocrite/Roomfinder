-- Newer Supabase projects no longer grant table access to the API roles by default.
-- Grant it explicitly; row level security (see the schema migration) still decides which rows each role sees.

grant usage on schema public to anon, authenticated;

-- Public renters (no account): read the directory, file reports.
grant select on public.amenities, public.landmarks, public.boarding_houses,
  public.boarding_house_amenities, public.boarding_house_images to anon;
grant insert on public.reports to anon;

-- Signed-in owners and admins.
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.amenities, public.landmarks, public.boarding_houses,
  public.boarding_house_amenities, public.boarding_house_images, public.reports to authenticated;

grant usage on all sequences in schema public to anon, authenticated;

-- Helper functions used inside RLS policies.
grant execute on function public.is_admin(), public.can_edit_listing(uuid), public.listing_is_public(uuid)
  to anon, authenticated;
