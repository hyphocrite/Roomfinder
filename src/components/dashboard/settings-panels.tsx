"use client";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useState, useTransition } from "react";
import { GraduationCap, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { addAmenity, deleteAmenity, deleteLandmark, saveLandmark } from "@/app/actions/admin";
import { ListingMap } from "@/components/listing/listing-map";
import { AmenityIcon, AMENITY_ICON_KEYS } from "@/components/ui/amenity-icon";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/format";
import type { Amenity, Landmark } from "@/lib/types";

function useAction() {
  const router = useRouter();
  const toast = useToast();
  const [busy, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, msg: string, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return toast({ title: r.error ?? "Failed", tone: "error" });
      toast({ title: msg, tone: "success" });
      after?.();
      router.refresh();
    });
  return { busy, run };
}

export function AmenitiesPanel({ amenities }: { amenities: Amenity[] }) {
  const { busy, run } = useAction();
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("sparkles");
  return (
    <section className="rounded-[1.5rem] border border-line bg-card p-6 shadow-soft">
      <h2 className="font-display text-2xl">Amenities</h2>
      <p className="mt-1 text-sm text-muted">The options owners can tick and renters can filter by.</p>
      <ul className="mt-5 flex flex-wrap gap-2">
        <AnimatePresence mode="popLayout">
          {amenities.map((a) => (
            <motion.li layout key={a.id} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="group flex items-center gap-2 rounded-full border border-line py-1.5 pr-1.5 pl-3 text-sm">
              <AmenityIcon icon={a.icon} className="size-3.5" /> {a.name}
              <button disabled={busy} onClick={() => run(() => deleteAmenity(a.id), `${a.name} removed`)} className="grid size-6 place-items-center rounded-full text-muted opacity-50 transition group-hover:opacity-100 hover:bg-danger/10 hover:text-danger" aria-label={`Remove ${a.name}`}>
                <X className="size-3" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <form
        onSubmit={(e) => { e.preventDefault(); if (name.trim()) run(() => addAmenity(name, icon), `${name} added`, () => setName("")); }}
        className="mt-6 rounded-2xl bg-paper-2/50 p-4"
      >
        <div className="flex flex-wrap gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New amenity, e.g. Rooftop" className={cn(inputClass, "flex-1 min-w-48")} />
          <Button type="submit" loading={busy} disabled={!name.trim()}><Plus className="size-4" /> Add</Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {["sparkles", ...AMENITY_ICON_KEYS].map((k) => (
            <button type="button" key={k} onClick={() => setIcon(k)} className={cn("grid size-9 place-items-center rounded-xl border transition", icon === k ? "border-ink bg-ink text-paper" : "border-line bg-card hover:border-ink/30")} aria-label={k}>
              <AmenityIcon icon={k} className="size-4" />
            </button>
          ))}
        </div>
      </form>
    </section>
  );
}

type Draft = { id?: number; name: string; short_name: string; lat: number; lng: number; is_default: boolean };

export function LandmarksPanel({ landmarks }: { landmarks: Landmark[] }) {
  const { busy, run } = useAction();
  const [draft, setDraft] = useState<Draft | null>(null);
  return (
    <section className="rounded-[1.5rem] border border-line bg-card p-6 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl">Landmarks</h2>
          <p className="mt-1 text-sm text-muted">Fixed points renters measure distance from. The starred one is the default.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setDraft({ name: "", short_name: "", lat: 7.3115, lng: 125.6698, is_default: false })}><Plus className="size-4" /> Add</Button>
      </div>
      <ul className="mt-5 divide-y divide-line">
        {landmarks.map((l) => (
          <li key={l.id} className="flex items-center gap-3 py-3">
            <span className={cn("grid size-9 place-items-center rounded-xl", l.is_default ? "bg-forest text-white" : "bg-paper-2")}><GraduationCap className="size-4" /></span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-sm font-medium">{l.name}{l.is_default && <Star className="size-3.5 fill-warning text-warning" />}</div>
              <div className="text-xs text-muted">“{l.short_name}” · {l.lat.toFixed(5)}, {l.lng.toFixed(5)}</div>
            </div>
            <button onClick={() => setDraft({ ...l })} className="grid size-8 place-items-center rounded-full hover:bg-paper-2" aria-label="Edit"><Pencil className="size-3.5" /></button>
            <button disabled={busy} onClick={() => run(() => deleteLandmark(l.id), "Landmark removed")} className="grid size-8 place-items-center rounded-full text-danger hover:bg-danger/10" aria-label="Delete"><Trash2 className="size-3.5" /></button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {draft && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={(e) => { e.preventDefault(); run(() => saveLandmark(draft), "Landmark saved", () => setDraft(null)); }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-4 rounded-2xl bg-paper-2/50 p-4">
              <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
                <Field label="Name"><input className={inputClass} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Panabo City Hall" /></Field>
                <Field label="Short name"><input className={inputClass} value={draft.short_name} onChange={(e) => setDraft({ ...draft, short_name: e.target.value })} placeholder="City Hall" /></Field>
              </div>
              <div className="h-64 overflow-hidden rounded-2xl border border-line">
                <ListingMap fit={false} zoom={15} center={{ lat: draft.lat, lng: draft.lng }} picker={{ value: { lat: draft.lat, lng: draft.lng }, onChange: (p) => setDraft({ ...draft, ...p }) }} />
              </div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.is_default} onChange={(e) => setDraft({ ...draft, is_default: e.target.checked })} className="size-4 accent-[#2f5d50]" /> Use as the default landmark</label>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setDraft(null)}>Cancel</Button>
                <Button type="submit" loading={busy}>Save landmark</Button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}
