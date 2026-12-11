"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/format";
import { LISTING_BUCKET } from "@/lib/images";
import { NEW_VISAYAS_BOUNDS as B } from "@/lib/geo";
import { ROOM_TYPES } from "@/lib/types";

export type ListingInput = {
  id: string;
  isNew: boolean;
  name: string;
  tagline: string;
  description: string;
  purok: string;
  street: string;
  landmark_note: string;
  lat: number | null;
  lng: number | null;
  price_min: number;
  price_max: number;
  room_types: string[];
  total_rooms: number | null;
  vacancies: number | null;
  gender_policy: "mixed" | "female" | "male";
  curfew: string;
  contact_name: string;
  contact_phone: string;
  contact_facebook: string;
  amenity_ids: number[];
  images: string[];
};

export type SaveResult = { ok: false; error: string; field?: string } | { ok: true };

function validate(i: ListingInput): SaveResult | null {
  if (i.name.trim().length < 3) return { ok: false, error: "Give your boarding house a name (at least 3 characters).", field: "name" };
  if (!i.purok.trim()) return { ok: false, error: "Add the purok.", field: "purok" };
  if (i.lat == null || i.lng == null) return { ok: false, error: "Drop a pin on the map to show where it is.", field: "location" };
  if (i.lat < B.minLat || i.lat > B.maxLat || i.lng < B.minLng || i.lng > B.maxLng) return { ok: false, error: "The pin must be inside New Visayas.", field: "location" };
  if (!(i.price_min > 0) || i.price_max < i.price_min) return { ok: false, error: "Check the price range.", field: "price" };
  if (!i.room_types.length || i.room_types.some((r) => !(ROOM_TYPES as readonly string[]).includes(r))) return { ok: false, error: "Choose at least one room type.", field: "rooms" };
  if (!i.contact_name.trim() || !i.contact_phone.trim()) return { ok: false, error: "Add a contact name and number.", field: "contact" };
  if (!i.images.length) return { ok: false, error: "Add at least one photo.", field: "photos" };
  return null;
}

export async function saveListing(input: ListingInput): Promise<SaveResult> {
  const viewer = await requireViewer();
  const invalid = validate(input);
  if (invalid) return invalid;
  const supabase = await createClient();

  const row = {
    name: input.name.trim(),
    tagline: input.tagline.trim() || null,
    description: input.description.trim(),
    purok: input.purok.trim(),
    street: input.street.trim() || null,
    landmark_note: input.landmark_note.trim() || null,
    lat: input.lat!,
    lng: input.lng!,
    price_min: Math.round(input.price_min),
    price_max: Math.round(input.price_max),
    room_types: input.room_types,
    total_rooms: input.total_rooms,
    vacancies: input.vacancies,
    gender_policy: input.gender_policy,
    curfew: input.curfew.trim() || null,
    contact_name: input.contact_name.trim(),
    contact_phone: input.contact_phone.trim(),
    contact_facebook: input.contact_facebook.trim() || null,
  };

  if (input.isNew) {
    const slug = `${slugify(row.name)}-${input.id.slice(0, 4)}`;
    const { error } = await supabase.from("boarding_houses").insert({ ...row, id: input.id, slug, owner_id: viewer.id });
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await supabase.from("boarding_houses").update(row).eq("id", input.id);
    if (error) return { ok: false, error: error.message };
  }

  // Replace amenities and images with the submitted set.
  await supabase.from("boarding_house_amenities").delete().eq("boarding_house_id", input.id);
  if (input.amenity_ids.length) {
    const { error } = await supabase.from("boarding_house_amenities").insert(input.amenity_ids.map((amenity_id) => ({ boarding_house_id: input.id, amenity_id })));
    if (error) return { ok: false, error: error.message };
  }
  const { data: oldImages } = await supabase.from("boarding_house_images").select("path").eq("boarding_house_id", input.id);
  await supabase.from("boarding_house_images").delete().eq("boarding_house_id", input.id);
  const { error: imgErr } = await supabase.from("boarding_house_images").insert(input.images.map((path, position) => ({ boarding_house_id: input.id, path, position })));
  if (imgErr) return { ok: false, error: imgErr.message };
  const removed = (oldImages ?? []).map((i) => i.path).filter((p) => !input.images.includes(p) && !p.startsWith("/") && !p.startsWith("http"));
  if (removed.length) await supabase.storage.from(LISTING_BUCKET).remove(removed);

  updateTag("listings");
  return { ok: true };
}

export async function setListingHidden(id: string, hidden: boolean) {
  await requireViewer();
  const supabase = await createClient();
  const { error } = await supabase.from("boarding_houses").update({ status: hidden ? "archived" : "pending" }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  updateTag("listings");
  return { ok: true };
}

export async function deleteListing(id: string) {
  await requireViewer();
  const supabase = await createClient();
  const { data: imgs } = await supabase.from("boarding_house_images").select("path").eq("boarding_house_id", id);
  const { error } = await supabase.from("boarding_houses").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  const paths = (imgs ?? []).map((i) => i.path).filter((p) => !p.startsWith("/") && !p.startsWith("http"));
  if (paths.length) await supabase.storage.from(LISTING_BUCKET).remove(paths);
  updateTag("listings");
  return { ok: true };
}

export async function finishAndGo(to: string) {
  redirect(to);
}
