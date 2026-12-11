"use client";
import { TimeAgo } from "@/components/ui/time-ago";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useState, useTransition } from "react";
import { AlertTriangle, Eye, EyeOff, MapPin, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteListing, setListingHidden } from "@/app/actions/listings";
import { StatusBadge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button-styles";
import { Confirm } from "@/components/ui/confirm";
import { Empty } from "@/components/ui/empty";
import { Photo } from "@/components/ui/photo";
import { useToast } from "@/components/ui/toast";
import { formatPriceRange } from "@/lib/format";
import type { Listing } from "@/lib/types";

export function MyListings({ listings }: { listings: Listing[] }) {
  if (listings.length === 0) {
    return (
      <Empty title="No boarding houses yet" body="Add your first boarding house. It will go live as soon as an admin approves it.">
        <Link href="/dashboard/listings/new" className={buttonClass("primary", "md")}><Plus className="size-4" /> Add a boarding house</Link>
      </Empty>
    );
  }
  return (
    <ul className="space-y-3">
      <AnimatePresence mode="popLayout">
        {listings.map((l, i) => (
          <motion.li
            layout
            key={l.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -40, transition: { duration: 0.25 } }}
            transition={{ delay: i * 0.05, type: "spring", stiffness: 300, damping: 30 }}
          >
            <Row listing={l} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

function Row({ listing: l }: { listing: Listing }) {
  const router = useRouter();
  const toast = useToast();
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const hidden = l.status === "archived";

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => {
      const r = await fn();
      if (r.ok) { toast({ title: msg, tone: "success" }); router.refresh(); }
      else toast({ title: r.error ?? "Something went wrong", tone: "error" });
      setConfirm(false); setMenu(false);
    });

  return (
    <div className="group relative flex flex-col gap-4 rounded-[1.5rem] border border-line bg-card p-3 shadow-soft transition-shadow duration-300 hover:shadow-lift sm:flex-row sm:items-center">
      <Photo path={l.images[0]?.path} alt={l.name} className="aspect-[4/3] w-full shrink-0 rounded-2xl sm:w-40" imgClassName="group-hover:scale-105" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-xl">{l.name}</h3>
          <StatusBadge status={l.status} />
        </div>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted"><MapPin className="size-3.5" />{l.purok}{l.street ? `, ${l.street}` : ""} · {formatPriceRange(l.price_min, l.price_max)}</p>
        <p className="mt-1 text-xs text-muted">Updated <TimeAgo iso={l.updated_at} /></p>
        {l.status === "rejected" && l.rejection_reason && (
          <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-danger/8 px-3 py-2 text-sm text-danger">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" /> {l.rejection_reason}
          </p>
        )}
        {l.status === "pending" && <p className="mt-2 text-sm text-warning">An admin is reviewing this listing. It will appear publicly once approved.</p>}
      </div>
      <div className="flex items-center gap-2 sm:pr-2">
        {l.status === "approved" && (
          <Link href={`/listings/${l.slug}`} className={buttonClass("ghost", "sm")}><Eye className="size-4" /> View</Link>
        )}
        <Link href={`/dashboard/listings/${l.id}/edit`} className={buttonClass("secondary", "sm")}><Pencil className="size-3.5" /> Edit</Link>
        <div className="relative">
          <button onClick={() => setMenu((m) => !m)} className="grid size-9 place-items-center rounded-full hover:bg-ink/5" aria-label="More actions"><MoreHorizontal className="size-4" /></button>
          <AnimatePresence>
            {menu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 z-20 mt-2 w-52 origin-top-right overflow-hidden rounded-2xl border border-line bg-card p-1.5 shadow-lift"
                >
                  <button disabled={pending} onClick={() => run(() => setListingHidden(l.id, !hidden), hidden ? "Sent back for review" : "Listing hidden")} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm hover:bg-paper-2">
                    {hidden ? <Eye className="size-4" /> : <EyeOff className="size-4" />} {hidden ? "Unhide (re-submit)" : "Hide from public"}
                  </button>
                  <button onClick={() => { setConfirm(true); setMenu(false); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-danger hover:bg-danger/8">
                    <Trash2 className="size-4" /> Delete
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
      <Confirm
        open={confirm}
        title={`Delete ${l.name}?`}
        body="This removes the listing and its photos for good. This can’t be undone."
        confirmLabel="Delete listing"
        loading={pending}
        onClose={() => setConfirm(false)}
        onConfirm={() => run(() => deleteListing(l.id), "Listing deleted")}
      />
    </div>
  );
}
