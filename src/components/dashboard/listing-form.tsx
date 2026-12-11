"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Loader2, MapPin, Star, Trash2, UploadCloud } from "lucide-react";
import { saveListing, type ListingInput } from "@/app/actions/listings";
import { ListingMap } from "@/components/listing/listing-map";
import { AmenityIcon } from "@/components/ui/amenity-icon";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/format";
import { distanceMeters, formatDistance, NEW_VISAYAS_BOUNDS as B } from "@/lib/geo";
import { imageUrl, LISTING_BUCKET } from "@/lib/images";
import { ROOM_TYPES, type Amenity, type Landmark, type Listing } from "@/lib/types";

const STEPS = [
  { key: "basics", title: "Basics", hint: "Name and description" },
  { key: "location", title: "Location", hint: "Address and map pin" },
  { key: "rooms", title: "Rooms & rent", hint: "Prices, rooms, rules" },
  { key: "amenities", title: "Amenities", hint: "What is included" },
  { key: "photos", title: "Photos", hint: "Show the place" },
  { key: "contact", title: "Contact", hint: "How renters reach you" },
] as const;

const FIELD_STEP: Record<string, number> = { name: 0, purok: 1, location: 1, price: 2, rooms: 2, photos: 4, contact: 5 };

type Photo = { path: string; uploading?: boolean; preview?: string; key: string };

export function ListingForm({ listing, newId, amenities, landmarks, userId, defaults }: {
  newId?: string;
  listing?: Listing;
  amenities: Amenity[];
  landmarks: Landmark[];
  userId: string;
  defaults: { contact_name: string; contact_phone: string };
}) {
  const router = useRouter();
  const toast = useToast();
  const id = listing?.id ?? newId!;
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [saving, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const [v, setV] = useState({
    name: listing?.name ?? "",
    tagline: listing?.tagline ?? "",
    description: listing?.description ?? "",
    purok: listing?.purok ?? "",
    street: listing?.street ?? "",
    landmark_note: listing?.landmark_note ?? "",
    lat: listing?.lat ?? null as number | null,
    lng: listing?.lng ?? null as number | null,
    price_min: listing?.price_min ?? 1500,
    price_max: listing?.price_max ?? 2500,
    room_types: listing?.room_types ?? [] as string[],
    total_rooms: listing?.total_rooms ?? null as number | null,
    vacancies: listing?.vacancies ?? null as number | null,
    gender_policy: listing?.gender_policy ?? "mixed" as "mixed" | "female" | "male",
    curfew: listing?.curfew ?? "",
    contact_name: listing?.contact_name ?? defaults.contact_name,
    contact_phone: listing?.contact_phone ?? defaults.contact_phone,
    contact_facebook: listing?.contact_facebook ?? "",
    amenity_ids: listing?.amenities.map((a) => a.id) ?? [] as number[],
  });
  const [photos, setPhotos] = useState<Photo[]>(listing?.images.map((i) => ({ path: i.path, key: i.id })) ?? []);
  const set = <K extends keyof typeof v>(k: K, val: (typeof v)[K]) => setV((s) => ({ ...s, [k]: val }));

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  function submit() {
    if (photos.some((p) => p.uploading)) {
      setError("Wait for your photos to finish uploading.");
      return;
    }
    const payload: ListingInput = { ...v, id, isNew: !listing, images: photos.map((p) => p.path) };
    start(async () => {
      const r = await saveListing(payload);
      if (!r.ok) {
        setError(r.error);
        if (r.field && FIELD_STEP[r.field] !== undefined) go(FIELD_STEP[r.field]);
        setError(r.error);
        return;
      }
      setDone(true);
      toast({ title: listing ? "Changes saved and sent for review" : "Submitted for review", tone: "success" });
      setTimeout(() => router.push("/dashboard"), 1400);
    });
  }

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-md py-24 text-center">
        <motion.div initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14 }} className="mx-auto grid size-20 place-items-center rounded-full bg-success text-white shadow-lift">
          <Check className="size-9" strokeWidth={2.5} />
        </motion.div>
        <h2 className="mt-6 font-display text-4xl">All set!</h2>
        <p className="mt-2 text-muted">An admin will review your listing shortly. Taking you back to your dashboard…</p>
      </motion.div>
    );
  }

  return (
    <div className="grid gap-10 xl:grid-cols-[240px_1fr]">
      {/* Stepper */}
      <ol className="flex gap-2 overflow-x-auto pb-2 xl:flex-col xl:gap-1 xl:overflow-visible">
        {STEPS.map((s, i) => {
          const state = i === step ? "current" : i < step ? "done" : "todo";
          return (
            <li key={s.key} className="shrink-0">
              <button onClick={() => go(i)} className="group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left xl:w-full">
                {state === "current" && <motion.span layoutId="step-bg" className="absolute inset-0 rounded-2xl border border-line bg-card shadow-soft" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className={cn("relative grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold transition-all duration-300", state === "done" ? "bg-forest text-white" : state === "current" ? "bg-ink text-paper" : "bg-paper-2 text-muted")}>
                  <AnimatePresence mode="wait" initial={false}>
                    {state === "done" ? (
                      <motion.span key="c" initial={{ scale: 0 }} animate={{ scale: 1 }}><Check className="size-4" /></motion.span>
                    ) : (
                      <motion.span key="n" initial={{ scale: 0 }} animate={{ scale: 1 }}>{i + 1}</motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className="relative">
                  <span className={cn("block text-sm font-medium", state === "todo" && "text-muted")}>{s.title}</span>
                  <span className="hidden text-xs text-muted xl:block">{s.hint}</span>
                </span>
              </button>
            </li>
          );
        })}
        <li className="mt-4 hidden px-3 xl:block">
          <div className="h-1.5 overflow-hidden rounded-full bg-line">
            <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ type: "spring", stiffness: 200, damping: 30 }} />
          </div>
          <p className="mt-2 text-xs text-muted">Step {step + 1} of {STEPS.length}</p>
        </li>
      </ol>

      {/* Step body */}
      <div className="min-w-0">
        <div className="relative rounded-[1.75rem] border border-line bg-card p-6 shadow-soft sm:p-8">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={step}
              custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: d * 40, filter: "blur(4px)" }),
                center: { opacity: 1, x: 0, filter: "blur(0px)" },
                exit: (d: number) => ({ opacity: 0, x: d * -40, filter: "blur(4px)" }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="font-display text-3xl">{STEPS[step].title}</h2>
              <p className="mt-1 mb-8 text-sm text-muted">{STEPS[step].hint}</p>

              {step === 0 && (
                <div className="space-y-5">
                  <Field label="Boarding house name"><input className={inputClass} value={v.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Casa Amihan" maxLength={80} /></Field>
                  <Field label="Short tagline" hint={`${v.tagline.length}/120`}><input className={inputClass} value={v.tagline} onChange={(e) => set("tagline", e.target.value)} maxLength={120} placeholder="One line that makes it stand out" /></Field>
                  <Field label="Description"><textarea rows={7} className={cn(inputClass, "resize-y")} value={v.description} onChange={(e) => set("description", e.target.value)} placeholder="Describe the rooms, the house rules, what's nearby, and anything renters should know." /></Field>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Purok"><input className={inputClass} value={v.purok} onChange={(e) => set("purok", e.target.value)} placeholder="e.g. Purok 3" /></Field>
                    <Field label="Street" hint="Optional"><input className={inputClass} value={v.street} onChange={(e) => set("street", e.target.value)} placeholder="e.g. Mabini St." /></Field>
                  </div>
                  <Field label="How to find it" hint="Optional"><input className={inputClass} value={v.landmark_note} onChange={(e) => set("landmark_note", e.target.value)} placeholder="e.g. Beside the sari-sari store, green gate" /></Field>
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="font-medium text-ink-2">Map pin</span>
                      <span className="text-xs text-muted">Click the map to drop a pin, then drag to adjust</span>
                    </div>
                    <div className="h-[380px] overflow-hidden rounded-2xl border border-line">
                      <ListingMap
                        landmarks={landmarks}
                        fit={false}
                        zoom={v.lat ? 17 : 15}
                        picker={{
                          value: v.lat != null && v.lng != null ? { lat: v.lat, lng: v.lng } : null,
                          onChange: (p) => setV((s) => ({ ...s, lat: p.lat, lng: p.lng })),
                        }}
                      />
                    </div>
                    <AnimatePresence>
                      {v.lat != null && v.lng != null && (
                        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex flex-wrap gap-2 text-xs">
                          {(v.lat < B.minLat || v.lat > B.maxLat || v.lng < B.minLng || v.lng > B.maxLng) ? (
                            <span className="rounded-full bg-danger/10 px-3 py-1.5 font-medium text-danger">This pin is outside New Visayas</span>
                          ) : (
                            landmarks.map((l) => (
                              <span key={l.id} className="flex items-center gap-1 rounded-full bg-paper-2 px-3 py-1.5"><MapPin className="size-3" />{formatDistance(distanceMeters({ lat: v.lat!, lng: v.lng! }, l))} to {l.short_name}</span>
                            ))
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Lowest monthly rent (₱)"><input type="number" min={0} step={50} className={inputClass} value={v.price_min} onChange={(e) => set("price_min", Number(e.target.value))} /></Field>
                    <Field label="Highest monthly rent (₱)"><input type="number" min={0} step={50} className={inputClass} value={v.price_max} onChange={(e) => set("price_max", Number(e.target.value))} /></Field>
                  </div>
                  <div>
                    <div className="mb-2 text-sm font-medium text-ink-2">Room types offered</div>
                    <div className="flex flex-wrap gap-2">
                      {ROOM_TYPES.map((r) => {
                        const on = v.room_types.includes(r);
                        return (
                          <motion.button whileTap={{ scale: 0.94 }} type="button" key={r} onClick={() => set("room_types", on ? v.room_types.filter((x) => x !== r) : [...v.room_types, r])} className={cn("rounded-full border px-4 py-2 text-sm font-medium transition-colors", on ? "border-ink bg-ink text-paper" : "border-line hover:border-ink/30")}>
                            {r}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-3">
                    <Field label="Total rooms"><input type="number" min={0} className={inputClass} value={v.total_rooms ?? ""} onChange={(e) => set("total_rooms", e.target.value === "" ? null : Number(e.target.value))} /></Field>
                    <Field label="Open slots now"><input type="number" min={0} className={inputClass} value={v.vacancies ?? ""} onChange={(e) => set("vacancies", e.target.value === "" ? null : Number(e.target.value))} /></Field>
                    <Field label="Curfew" hint="Optional"><input className={inputClass} value={v.curfew} onChange={(e) => set("curfew", e.target.value)} placeholder="e.g. 10:00 PM" /></Field>
                  </div>
                  <div>
                    <div className="mb-2 text-sm font-medium text-ink-2">Who can stay</div>
                    <div className="inline-flex rounded-full border border-line bg-paper-2/50 p-1">
                      {([["mixed", "Anyone"], ["female", "Female only"], ["male", "Male only"]] as const).map(([k, label]) => (
                        <button type="button" key={k} onClick={() => set("gender_policy", k)} className={cn("relative rounded-full px-4 py-2 text-sm font-medium", v.gender_policy === k ? "text-paper" : "text-ink-2")}>
                          {v.gender_policy === k && <motion.span layoutId="gender-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
                          <span className="relative">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {amenities.map((a, i) => {
                    const on = v.amenity_ids.includes(a.id);
                    return (
                      <motion.button
                        type="button"
                        key={a.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.02 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => set("amenity_ids", on ? v.amenity_ids.filter((x) => x !== a.id) : [...v.amenity_ids, a.id])}
                        className={cn("flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm transition-all duration-200", on ? "border-forest bg-forest text-white shadow-soft" : "border-line hover:border-ink/30")}
                      >
                        <AmenityIcon icon={a.icon} className="size-4 shrink-0" />
                        <span className="flex-1">{a.name}</span>
                        <AnimatePresence>{on && <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}><Check className="size-4" /></motion.span>}</AnimatePresence>
                      </motion.button>
                    );
                  })}
                </div>
              )}

              {step === 4 && <PhotoStep photos={photos} setPhotos={setPhotos} userId={userId} listingId={id} />}

              {step === 5 && (
                <div className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Contact name"><input className={inputClass} value={v.contact_name} onChange={(e) => set("contact_name", e.target.value)} /></Field>
                    <Field label="Mobile number"><input className={inputClass} value={v.contact_phone} onChange={(e) => set("contact_phone", e.target.value)} placeholder="09xx xxx xxxx" /></Field>
                  </div>
                  <Field label="Facebook page or profile" hint="Optional"><input className={inputClass} value={v.contact_facebook} onChange={(e) => set("contact_facebook", e.target.value)} placeholder="facebook.com/yourpage" /></Field>
                  <div className="rounded-2xl bg-paper-2/70 p-4 text-sm text-muted">
                    When you submit, an admin reviews your listing before it appears publicly. Editing a live listing sends it back for a quick review.
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <AnimatePresence>
            {error && (
              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto", x: [0, -6, 6, -3, 3, 0] }} exit={{ opacity: 0, height: 0 }} className="mt-6 rounded-xl bg-danger/10 px-4 py-2.5 text-sm text-danger">
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center justify-between">
          {step > 0 ? (
            <Button variant="ghost" onClick={() => go(step - 1)}><ArrowLeft className="size-4" /> Back</Button>
          ) : (
            <Link href="/dashboard" className="px-4 text-sm font-medium text-muted hover:text-ink">Cancel</Link>
          )}
          {step < STEPS.length - 1 ? (
            <Button onClick={() => go(step + 1)} className="group">Continue <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></Button>
          ) : (
            <Button variant="forest" loading={saving} onClick={submit}>
              <Check className="size-4" /> {listing ? "Save and send for review" : "Submit for review"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

async function compress(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const canvas = new OffscreenCanvas(Math.round(bmp.width * scale), Math.round(bmp.height * scale));
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await canvas.convertToBlob({ type: "image/webp", quality: 0.85 });
  } catch {
    return file;
  }
}

function PhotoStep({ photos, setPhotos, userId, listingId }: { photos: Photo[]; setPhotos: React.Dispatch<React.SetStateAction<Photo[]>>; userId: string; listingId: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const toast = useToast();

  async function upload(files: FileList | File[]) {
    const supabase = createClient();
    const list = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, 12 - photos.length);
    for (const f of list) {
      const key = crypto.randomUUID();
      const preview = URL.createObjectURL(f);
      setPhotos((p) => [...p, { key, path: "", preview, uploading: true }]);
      const blob = await compress(f);
      const ext = blob.type === "image/webp" ? "webp" : (f.name.includes(".") && f.name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "")) || "jpg";
      const path = `${userId}/${listingId}/${key}.${ext}`;
      const { error } = await supabase.storage.from(LISTING_BUCKET).upload(path, blob, { contentType: blob.type, upsert: false });
      if (error) {
        toast({ title: `Upload failed: ${error.message}`, tone: "error" });
        setPhotos((p) => p.filter((x) => x.key !== key));
      } else {
        setPhotos((p) => p.map((x) => (x.key === key ? { ...x, path, uploading: false } : x)));
      }
    }
  }

  return (
    <div>
      <motion.div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}
        onClick={() => input.current?.click()}
        animate={{ scale: over ? 1.02 : 1, borderColor: over ? "#c0532d" : "#e5ddd0", backgroundColor: over ? "rgba(192,83,45,0.05)" : "rgba(239,233,223,0.4)" }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border-2 border-dashed px-6 py-12 text-center"
      >
        <motion.div animate={{ y: over ? -6 : 0 }} className="grid size-14 place-items-center rounded-2xl bg-card shadow-soft">
          <UploadCloud className="size-6 text-accent" />
        </motion.div>
        <p className="mt-4 font-medium">Drop photos here or click to upload</p>
        <p className="mt-1 text-sm text-muted">JPG, PNG or WebP · up to 12 photos · the first photo is the cover</p>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files && upload(e.target.files)} />
      </motion.div>

      <motion.ul layout className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <AnimatePresence>
          {photos.map((p, i) => (
            <motion.li
              layout
              key={p.key}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-paper-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.preview ?? imageUrl(p.path)} alt="" className={cn("h-full w-full object-cover transition", p.uploading && "scale-105 blur-[2px] brightness-75")} />
              {p.uploading && <div className="absolute inset-0 grid place-items-center"><Loader2 className="size-6 animate-spin text-white" /></div>}
              {i === 0 && !p.uploading && <span className="absolute top-2 left-2 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">Cover</span>}
              {!p.uploading && (
                <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  {i > 0 && (
                    <button type="button" onClick={() => setPhotos((all) => [p, ...all.filter((x) => x.key !== p.key)])} className="flex items-center gap-1 rounded-full bg-card/95 px-2.5 py-1.5 text-xs font-medium shadow-soft" title="Make cover">
                      <Star className="size-3" /> Cover
                    </button>
                  )}
                  <button type="button" onClick={() => setPhotos((all) => all.filter((x) => x.key !== p.key))} className="grid size-7 place-items-center rounded-full bg-card/95 text-danger shadow-soft" aria-label="Remove photo">
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
        {photos.length === 0 && (
          <li className="col-span-full flex items-center justify-center gap-2 py-4 text-sm text-muted"><ImagePlus className="size-4" /> No photos yet</li>
        )}
      </motion.ul>
    </div>
  );
}
