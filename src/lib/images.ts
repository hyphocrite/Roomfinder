import { SUPABASE_URL } from "@/lib/env";

export const LISTING_BUCKET = "listing-images";

/** Image paths are either app-relative (/seed/...), absolute URLs, or storage object paths. */
export function imageUrl(path: string | undefined | null) {
  if (!path) return "/seed/placeholder.svg";
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/${LISTING_BUCKET}/${path}`;
}
