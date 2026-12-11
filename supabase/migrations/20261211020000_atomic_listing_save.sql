-- Save a listing with its amenities and photos in one transaction.
-- Before, the app ran these as separate requests, so a failure halfway (e.g. inserting photos)
-- could leave a listing with no photos or amenities. A function body runs as one transaction:
-- any error rolls back every change.
--
-- security invoker: runs as the signed-in user, so row level security and the listing,
-- photo and profile triggers all still apply.

create or replace function public.save_listing(
  p_id uuid,
  p_is_new boolean,
  p_slug text,
  p_row jsonb,
  p_amenity_ids smallint[],
  p_images text[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_is_new then
    insert into public.boarding_houses (
      id, slug, owner_id, name, tagline, description, purok, street, landmark_note, lat, lng,
      price_min, price_max, room_types, total_rooms, vacancies, gender_policy, curfew,
      contact_name, contact_phone, contact_facebook
    ) values (
      p_id, p_slug, auth.uid(), p_row ->> 'name', p_row ->> 'tagline', coalesce(p_row ->> 'description', ''),
      p_row ->> 'purok', p_row ->> 'street', p_row ->> 'landmark_note',
      (p_row ->> 'lat')::double precision, (p_row ->> 'lng')::double precision,
      (p_row ->> 'price_min')::integer, (p_row ->> 'price_max')::integer,
      array(select jsonb_array_elements_text(p_row -> 'room_types')),
      (p_row ->> 'total_rooms')::smallint, (p_row ->> 'vacancies')::smallint,
      p_row ->> 'gender_policy', p_row ->> 'curfew',
      p_row ->> 'contact_name', p_row ->> 'contact_phone', p_row ->> 'contact_facebook'
    );
  else
    update public.boarding_houses set
      name = p_row ->> 'name',
      tagline = p_row ->> 'tagline',
      description = coalesce(p_row ->> 'description', ''),
      purok = p_row ->> 'purok',
      street = p_row ->> 'street',
      landmark_note = p_row ->> 'landmark_note',
      lat = (p_row ->> 'lat')::double precision,
      lng = (p_row ->> 'lng')::double precision,
      price_min = (p_row ->> 'price_min')::integer,
      price_max = (p_row ->> 'price_max')::integer,
      room_types = array(select jsonb_array_elements_text(p_row -> 'room_types')),
      total_rooms = (p_row ->> 'total_rooms')::smallint,
      vacancies = (p_row ->> 'vacancies')::smallint,
      gender_policy = p_row ->> 'gender_policy',
      curfew = p_row ->> 'curfew',
      contact_name = p_row ->> 'contact_name',
      contact_phone = p_row ->> 'contact_phone',
      contact_facebook = p_row ->> 'contact_facebook'
    where id = p_id;
    -- RLS hides listings the user may not edit, so "no row" also means "not yours".
    if not found then
      raise exception 'listing_not_found' using errcode = 'P0002';
    end if;
  end if;

  delete from public.boarding_house_amenities where boarding_house_id = p_id;
  insert into public.boarding_house_amenities (boarding_house_id, amenity_id)
    select p_id, a from unnest(coalesce(p_amenity_ids, '{}')) as a;

  delete from public.boarding_house_images where boarding_house_id = p_id;
  insert into public.boarding_house_images (boarding_house_id, path, position)
    select p_id, img.path, (img.ord - 1)::smallint
    from unnest(coalesce(p_images, '{}')) with ordinality as img(path, ord);
end;
$$;

revoke execute on function public.save_listing(uuid, boolean, text, jsonb, smallint[], text[]) from public, anon;
grant execute on function public.save_listing(uuid, boolean, text, jsonb, smallint[], text[]) to authenticated;
