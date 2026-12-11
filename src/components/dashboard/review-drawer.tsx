"use client";
import { TimeAgo } from "@/components/ui/time-ago";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { BadgeCheck, MapPin, Pencil, X } from "lucide-react";
import { ListingMap } from "@/components/listing/listing-map";
import { AmenityIcon } from "@/components/ui/amenity-icon";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonClass } from "@/components/ui/button-styles";
import { inputClass } from "@/components/ui/field";
import { Photo } from "@/components/ui/photo";
import { cn, formatPriceRange } from "@/lib/format";
import { GENDER_LABEL, type Landmark, type Listing } from "@/lib/types";

export type AdminListing = Listing & { owner: { full_name: string; is_verified: boolean } | null };

export function ReviewDrawer({ listing, landmarks, onClose, onDecide, busy }: {
  listing: AdminListing | null;
  landmarks: Landmark[];
  onClose: () => void;
  onDecide: (decision: "approved" | "rejected" | "archived", reason?: string) => void;
  busy: boolean;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [lastId, setLastId] = useState(listing?.id);
  if (listing?.id !== lastId) {
    setLastId(listing?.id);
    setRejecting(false);
    setReason("");
  }
  useEffect(() => {
    if (!listing) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [listing, onClose]);

  return (
    <AnimatePresence>
      {listing && (
        <>
          <motion.div className="fixed inset-0 z-[1400] bg-ink/30 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            className="fixed inset-y-2 right-2 z-[1500] flex w-[calc(100%-1rem)] max-w-2xl flex-col overflow-hidden rounded-[1.75rem] bg-card shadow-lift"
            initial={{ x: "105%" }}
            animate={{ x: 0 }}
            exit={{ x: "105%" }}
            transition={{ type: "spring", stiffness: 300, damping: 34 }}
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <div className="flex items-center gap-3">
                <StatusBadge status={listing.status} />
                <span className="text-xs text-muted">Updated <TimeAgo iso={listing.updated_at} /></span>
              </div>
              <div className="flex items-center gap-1">
                <Link href={`/dashboard/listings/${listing.id}/edit`} className={buttonClass("ghost", "sm")}><Pencil className="size-3.5" /> Edit</Link>
                <button onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-paper-2" aria-label="Close"><X className="size-4" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-3 gap-1.5 p-2">
                {listing.images.slice(0, 3).map((img, i) => (
                  <motion.div key={img.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06 }} className={cn(i === 0 && "col-span-2 row-span-2")}>
                    <Photo path={img.path} alt="" className={cn("h-full w-full rounded-2xl", i === 0 ? "aspect-[4/3]" : "aspect-square")} />
                  </motion.div>
                ))}
              </div>
              <div className="space-y-6 px-6 py-5">
                <div>
                  <h2 className="font-display text-3xl">{listing.name}</h2>
                  {listing.tagline && <p className="mt-1 text-muted">{listing.tagline}</p>}
                  <p className="mt-2 flex items-center gap-1 text-sm text-muted"><MapPin className="size-3.5" />{listing.purok}{listing.street ? `, ${listing.street}` : ""}</p>
                </div>
                <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  {[
                    ["Rent", formatPriceRange(listing.price_min, listing.price_max)],
                    ["Rooms", listing.room_types.join(", ")],
                    ["Who", GENDER_LABEL[listing.gender_policy]],
                    ["Slots", `${listing.vacancies ?? "?"} / ${listing.total_rooms ?? "?"}`],
                  ].map(([k, val]) => (
                    <div key={k} className="rounded-2xl bg-paper-2/60 p-3"><dt className="text-xs text-muted">{k}</dt><dd className="mt-0.5 font-medium">{val}</dd></div>
                  ))}
                </dl>
                <p className="text-sm leading-relaxed whitespace-pre-line text-ink-2">{listing.description || <em className="text-muted">No description.</em>}</p>
                <div className="flex flex-wrap gap-2">
                  {listing.amenities.map((a) => (
                    <span key={a.id} className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs"><AmenityIcon icon={a.icon} className="size-3.5" />{a.name}</span>
                  ))}
                </div>
                <div className="h-56 overflow-hidden rounded-2xl border border-line">
                  <ListingMap
                    listings={[{ id: listing.id, slug: listing.slug, name: listing.name, lat: listing.lat, lng: listing.lng, price_min: listing.price_min, purok: listing.purok }]}
                    landmarks={landmarks}
                    activeId={listing.id}
                    fit={false}
                    center={{ lat: listing.lat, lng: listing.lng }}
                    zoom={16}
                  />
                </div>
                <div className="rounded-2xl border border-line p-4 text-sm">
                  <div className="text-xs text-muted">Submitted by</div>
                  <div className="mt-1 flex items-center gap-1.5 font-medium">{listing.owner?.full_name ?? "Unknown"}{listing.owner?.is_verified && <BadgeCheck className="size-4 text-forest" />}</div>
                  <div className="mt-1 text-muted">Contact on listing: {listing.contact_name} · {listing.contact_phone}</div>
                </div>
              </div>
            </div>
            <div className="border-t border-line px-6 py-4">
              <AnimatePresence initial={false}>
                {rejecting && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <textarea autoFocus rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Tell the owner what to fix (they will see this)" className={cn(inputClass, "mb-3 resize-none")} />
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {listing.status !== "archived" && !rejecting && <Button variant="ghost" disabled={busy} onClick={() => onDecide("archived")}>Hide</Button>}
                {rejecting ? (
                  <>
                    <Button variant="ghost" onClick={() => setRejecting(false)}>Cancel</Button>
                    <Button variant="danger" loading={busy} onClick={() => onDecide("rejected", reason)}>Send back to owner</Button>
                  </>
                ) : (
                  <>
                    {listing.status !== "rejected" && <Button variant="secondary" disabled={busy} onClick={() => setRejecting(true)}>Request changes</Button>}
                    {listing.status !== "approved" && <Button variant="forest" loading={busy} onClick={() => onDecide("approved")}>Approve and publish</Button>}
                  </>
                )}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
