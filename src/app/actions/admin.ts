"use server";
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type Result = { ok: boolean; error?: string };

// Server actions are public endpoints: TypeScript types are not checked at runtime, so validate inputs here.
const DECISIONS = ["approved", "rejected", "archived"] as const;
const REPORT_STATUSES = ["resolved", "dismissed", "open"] as const;
const NOT_FOUND: Result = { ok: false, error: "Not found. Refresh and try again." };

export async function moderateListing(id: string, decision: "approved" | "rejected" | "archived", reason?: string): Promise<Result> {
  await requireAdmin();
  if (!DECISIONS.includes(decision)) return { ok: false, error: "Unknown decision." };
  const note = typeof reason === "string" ? reason.trim().slice(0, 500) : "";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("boarding_houses")
    .update({ status: decision, rejection_reason: decision === "rejected" ? note || "Please review your listing details." : null })
    .eq("id", id)
    .select("id");
  if (error) return { ok: false, error: error.message };
  if (!data?.length) return NOT_FOUND;
  updateTag("listings");
  return { ok: true };
}

export async function setReportStatus(id: string, status: "resolved" | "dismissed" | "open"): Promise<Result> {
  await requireAdmin();
  if (!REPORT_STATUSES.includes(status)) return { ok: false, error: "Unknown status." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("reports").update({ status, resolved_at: status === "open" ? null : new Date().toISOString() }).eq("id", id).select("id");
  if (error) return { ok: false, error: error.message };
  if (!data?.length) return NOT_FOUND;
  updateTag("reports");
  return { ok: true };
}

export async function updateOwner(id: string, patch: { is_verified?: boolean; role?: "owner" | "admin" }): Promise<Result> {
  const viewer = await requireAdmin();
  // Only these two fields may change here; ignore anything else a caller sends.
  const update: { is_verified?: boolean; role?: "owner" | "admin" } = {};
  if (typeof patch?.is_verified === "boolean") update.is_verified = patch.is_verified;
  if (patch?.role === "owner" || patch?.role === "admin") update.role = patch.role;
  if (!Object.keys(update).length) return { ok: false, error: "Nothing to change." };
  if (id === viewer.id && update.role === "owner") return { ok: false, error: "You can’t remove your own admin access." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").update(update).eq("id", id).select("id");
  if (error) return { ok: false, error: error.message };
  if (!data?.length) return NOT_FOUND;
  return { ok: true };
}

export async function addAmenity(name: string, icon: string): Promise<Result> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("amenities").insert({ name: name.trim(), icon });
  if (error) return { ok: false, error: error.code === "23505" ? "That amenity already exists." : error.message };
  updateTag("amenities");
  updateTag("listings");
  return { ok: true };
}

export async function deleteAmenity(id: number): Promise<Result> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("amenities").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  updateTag("amenities");
  updateTag("listings");
  return { ok: true };
}

export async function saveLandmark(input: { id?: number; name: string; short_name: string; lat: number; lng: number; is_default: boolean }): Promise<Result> {
  await requireAdmin();
  const supabase = await createClient();
  if (!input.name.trim() || !input.short_name.trim()) return { ok: false, error: "Name and short name are required." };
  if (input.is_default) await supabase.from("landmarks").update({ is_default: false }).neq("id", input.id ?? -1);
  const row = { name: input.name.trim(), short_name: input.short_name.trim(), lat: input.lat, lng: input.lng, is_default: input.is_default };
  const { error } = input.id ? await supabase.from("landmarks").update(row).eq("id", input.id) : await supabase.from("landmarks").insert(row);
  if (error) return { ok: false, error: error.message };
  updateTag("landmarks");
  return { ok: true };
}

export async function deleteLandmark(id: number): Promise<Result> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("landmarks").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  updateTag("landmarks");
  return { ok: true };
}
