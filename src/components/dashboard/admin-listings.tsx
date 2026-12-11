"use client";
import { TimeAgo } from "@/components/ui/time-ago";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMemo, useState, useTransition } from "react";
import { BadgeCheck, Search } from "lucide-react";
import { moderateListing } from "@/app/actions/admin";
import { StatusBadge } from "@/components/ui/badge";
import { Empty } from "@/components/ui/empty";
import { Photo } from "@/components/ui/photo";
import { useToast } from "@/components/ui/toast";
import { cn, formatPriceRange } from "@/lib/format";
import type { Landmark, ListingStatus } from "@/lib/types";
import { ReviewDrawer, type AdminListing } from "./review-drawer";

const TABS: { key: ListingStatus | "all"; label: string }[] = [
  { key: "pending", label: "Review queue" },
  { key: "approved", label: "Live" },
  { key: "rejected", label: "Needs changes" },
  { key: "archived", label: "Hidden" },
  { key: "all", label: "All" },
];

export function AdminListings({ listings, landmarks, initialTab }: { listings: AdminListing[]; landmarks: Landmark[]; initialTab?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>((TABS.find((t) => t.key === initialTab)?.key) ?? "pending");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const counts = useMemo(() => Object.fromEntries(TABS.map((t) => [t.key, t.key === "all" ? listings.length : listings.filter((l) => l.status === t.key).length])), [listings]);
  const shown = listings.filter((l) => (tab === "all" || l.status === tab) && (!q || `${l.name} ${l.purok} ${l.owner?.full_name}`.toLowerCase().includes(q.toLowerCase())));
  const open = listings.find((l) => l.id === openId) ?? null;

  const decide = (decision: "approved" | "rejected" | "archived", reason?: string) =>
    start(async () => {
      if (!open) return;
      const r = await moderateListing(open.id, decision, reason);
      if (!r.ok) return toast({ title: r.error ?? "Failed", tone: "error" });
      toast({ title: decision === "approved" ? `${open.name} is now live` : decision === "rejected" ? "Sent back to the owner" : "Listing hidden", tone: "success" });
      setOpenId(null);
      router.refresh();
    });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line">
        <LayoutGroup id="admin-tabs">
          <div className="-mb-px flex gap-1 overflow-x-auto">
            {TABS.map((t) => (
              <button key={t.key} onClick={() => setTab(t.key)} className={cn("relative flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors", tab === t.key ? "text-ink" : "text-muted hover:text-ink")}>
                {t.label}
                <span className={cn("rounded-full px-1.5 py-0.5 text-[11px] tabular-nums", tab === t.key ? "bg-ink text-paper" : "bg-paper-2")}>{counts[t.key]}</span>
                {tab === t.key && <motion.span layoutId="tab-underline" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent" />}
              </button>
            ))}
          </div>
        </LayoutGroup>
        <label className="mb-2 flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-2 text-sm">
          <Search className="size-4 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search listings or owners" className="w-48 bg-transparent outline-none" />
        </label>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="mt-6">
          {shown.length === 0 ? (
            <Empty title={tab === "pending" ? "All caught up" : "Nothing here"} body={tab === "pending" ? "There are no listings waiting for review." : "No listings match this view."} />
          ) : (
            <ul className="overflow-hidden rounded-[1.5rem] border border-line bg-card shadow-soft">
              <AnimatePresence mode="popLayout">
                {shown.map((l, i) => (
                  <motion.li layout key={l.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ delay: i * 0.03 }} className="border-b border-line last:border-0">
                    <button onClick={() => setOpenId(l.id)} className="group flex w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-paper-2/50">
                      <Photo path={l.images[0]?.path} alt="" className="size-14 shrink-0 rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{l.name}</div>
                        <div className="flex items-center gap-1 truncate text-xs text-muted">
                          {l.owner?.full_name ?? "—"} {l.owner?.is_verified && <BadgeCheck className="size-3 text-forest" />} · {l.purok} · {formatPriceRange(l.price_min, l.price_max)}
                        </div>
                      </div>
                      <span className="hidden text-xs text-muted sm:block"><TimeAgo iso={l.updated_at} /></span>
                      <StatusBadge status={l.status} />
                      <span className="hidden rounded-full border border-line px-3 py-1.5 text-xs font-medium transition-all group-hover:border-ink group-hover:bg-ink group-hover:text-paper md:block">
                        {l.status === "pending" ? "Review" : "Open"}
                      </span>
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </motion.div>
      </AnimatePresence>

      <ReviewDrawer listing={open} landmarks={landmarks} onClose={() => setOpenId(null)} onDecide={decide} busy={busy} />
    </div>
  );
}
