"use server";
import { createPublicClient } from "@/lib/supabase/public";
import { REPORT_REASONS } from "@/lib/types";

export async function submitReport(_: unknown, form: FormData): Promise<{ ok: boolean; error?: string }> {
  const listingId = String(form.get("listing_id") ?? "");
  const reason = String(form.get("reason") ?? "");
  const details = String(form.get("details") ?? "").trim().slice(0, 1000);
  if (!listingId || !Object.hasOwn(REPORT_REASONS, reason)) return { ok: false, error: "Please choose a reason." };
  const supabase = createPublicClient();
  const { error } = await supabase.from("reports").insert({ boarding_house_id: listingId, reason, details: details || null });
  if (error) {
    // Raised by the rate-limit trigger in the security migration.
    if (error.message.includes("too_many_reports")) return { ok: false, error: "This listing has already been reported several times recently. An admin will look at it." };
    return { ok: false, error: "Could not send your report. Please try again." };
  }
  return { ok: true };
}
