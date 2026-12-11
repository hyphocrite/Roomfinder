"use server";
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type Result = { ok: boolean; error?: string };

export async function moderateListing(id: string, decision: "approved" | "rejected" | "archived", reason?: string): Promise<Result> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("boarding_houses")
    .update({ status: decision, rejection_reason: decision === "rejected" ? reason?.trim() || "Please review your listing details." : null })
    .eq("id", id);
  if (error) return { ok: false, error: error.message };
  updateTag("listings");
  return { ok: true };
}

export async function setReportStatus(id: string, status: "resolved" | "dismissed" | "open"): Promise<Result> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("reports").update({ status, resolved_at: status === "open" ? null : new Date().toISOString() }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  updateTag("reports");
  return { ok: true };
}

export async function updateOwner(id: string, patch: { is_verified?: boolean; role?: "owner" | "admin" }): Promise<Result> {
  const viewer = await requireAdmin();
  if (id === viewer.id && patch.role === "owner") return { ok: false, error: "You can’t remove your own admin access." };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(patch).eq("id", id);
  if (error) return { ok: false, error: error.message };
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
