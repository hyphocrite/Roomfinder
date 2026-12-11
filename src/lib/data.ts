import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Amenity, Landmark, Listing } from "@/lib/types";

export const LISTING_SELECT = `
  *,
  amenities:boarding_house_amenities(amenity:amenities(id, name, icon)),
  images:boarding_house_images(id, path, position)
`;

type RawListing = Omit<Listing, "amenities"> & { amenities: { amenity: Amenity }[] };

export function normalizeListing(raw: RawListing): Listing {
  return {
    ...raw,
    amenities: raw.amenities.map((a) => a.amenity).sort((a, b) => a.name.localeCompare(b.name)),
    images: [...raw.images].sort((a, b) => a.position - b.position),
  };
}

export async function getApprovedListings(): Promise<Listing[]> {
  "use cache";
  cacheTag("listings");
  cacheLife("minutes");
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("boarding_houses")
    .select(LISTING_SELECT)
    .eq("status", "approved")
    .order("approved_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as RawListing[]).map(normalizeListing);
}

export async function getListingBySlug(slug: string): Promise<Listing | null> {
  "use cache";
  cacheTag("listings", `listing:${slug}`);
  cacheLife("minutes");
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("boarding_houses")
    .select(LISTING_SELECT)
    .eq("slug", slug)
    .eq("status", "approved")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? normalizeListing(data as RawListing) : null;
}

export async function getAmenities(): Promise<Amenity[]> {
  "use cache";
  cacheTag("amenities");
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("amenities").select("id, name, icon").order("name");
  if (error) throw new Error(error.message);
  return data;
}

export async function getLandmarks(): Promise<Landmark[]> {
  "use cache";
  cacheTag("landmarks");
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("landmarks")
    .select("id, name, short_name, lat, lng, is_default")
    .order("is_default", { ascending: false })
    .order("name");
  if (error) throw new Error(error.message);
  return data;
}
