import "server-only";
import { createClient } from "@/lib/supabase/server";
import { LISTING_SELECT, normalizeListing } from "@/lib/data";
import type { Listing } from "@/lib/types";

/** Listings visible to the signed-in user through RLS (owners: their own; admins: all). */
export async function getMyListings(ownerId: string): Promise<Listing[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("boarding_houses").select(LISTING_SELECT).eq("owner_id", ownerId).order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[]).map(normalizeListing);
}

export async function getAllListingsForAdmin(): Promise<(Listing & { owner: { full_name: string; is_verified: boolean } | null })[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("boarding_houses")
    .select(`${LISTING_SELECT}, owner:profiles(full_name, is_verified)`)
    .order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[]).map((d) => ({ ...normalizeListing(d), owner: d.owner }));
}

export async function getEditableListing(id: string): Promise<Listing | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("boarding_houses").select(LISTING_SELECT).eq("id", id).maybeSingle();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data ? normalizeListing(data as any) : null;
}
