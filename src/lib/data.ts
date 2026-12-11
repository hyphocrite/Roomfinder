import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Amenity, Landmark, Listing } from "@/lib/types";

export const LISTING_SELECT = `
  *,
  amenities:boarding_house_amenities(amenity:amenities(id, name, icon)),
  images:boarding_house_images(id, path, position)
`;

/**
 * `next build` prerenders pages, which calls Supabase. If Supabase cannot be reached at all
 * (e.g. a paused free project or a network blip), build with empty data instead of failing the deploy;
 * the cache refreshes with real data within minutes of going live.
 *
 * Any other error means the setup is wrong (missing tables, wrong project or key, no permissions),
 * and fails the build with a clear message rather than shipping an empty site. At runtime errors always throw.
 */
const IS_BUILD = process.env.NEXT_PHASE === "phase-production-build";
const UNREACHABLE = /fetch failed|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|ETIMEDOUT|ECONNRESET|network|timed? ?out/i;

type SupabaseError = { message: string; code?: string | null; hint?: string | null };

function failOrEmpty<T>(what: string, error: SupabaseError, empty: T): T {
  if (IS_BUILD && !error.code && UNREACHABLE.test(error.message)) {
    console.warn(`[build] Supabase is unreachable (${error.message}); building ${what} with empty data. It will refresh once the site is live.`);
    return empty;
  }
  const hint =
    error.code === "PGRST205" || error.code === "42P01"
      ? " The tables do not exist in this Supabase project: check NEXT_PUBLIC_SUPABASE_URL points at the right project, and that supabase/migrations have been run there."
      : error.code === "42501"
        ? " Permission denied: run the grant_api_roles migration in this Supabase project."
        : /api key|jwt|unauthorized/i.test(error.message)
          ? " Check NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY belongs to the same project as NEXT_PUBLIC_SUPABASE_URL."
          : "";
  throw new Error(`Could not load ${what} from Supabase: ${error.message}${error.code ? ` (${error.code})` : ""}.${hint}`);
}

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
  if (error) return failOrEmpty("listings", error, []);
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
  if (error) return failOrEmpty("listing", error, null);
  return data ? normalizeListing(data as RawListing) : null;
}

export async function getAmenities(): Promise<Amenity[]> {
  "use cache";
  cacheTag("amenities");
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("amenities").select("id, name, icon").order("name");
  if (error) return failOrEmpty("amenities", error, []);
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
  if (error) return failOrEmpty("landmarks", error, []);
  return data;
}
