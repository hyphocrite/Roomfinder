"use client";
import { TimeAgo } from "@/components/ui/time-ago";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useState, useTransition } from "react";
import { Check, ExternalLink, Flag, RotateCcw, X } from "lucide-react";
import { setReportStatus } from "@/app/actions/admin";
import { Empty } from "@/components/ui/empty";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/format";
import { REPORT_REASONS, type Report } from "@/lib/types";

export function ReportsList({ reports }: { reports: Report[] }) {
  const [tab, setTab] = useState<"open" | "closed">("open");
  const router = useRouter();
  const toast = useToast();
  const [busy, start] = useTransition();
  const shown = reports.filter((r) => (tab === "open" ? r.status === "open" : r.status !== "open"));

  const act = (id: string, status: "resolved" | "dismissed" | "open") =>
    start(async () => {
      const r = await setReportStatus(id, status);
      if (!r.ok) return toast({ title: r.error ?? "Failed", tone: "error" });
      toast({ title: status === "open" ? "Report reopened" : status === "resolved" ? "Marked as resolved" : "Report dismissed", tone: "success" });
      router.refresh();
    });

  return (
    <div>
      <LayoutGroup id="report-tabs">
        <div className="inline-flex rounded-full border border-line bg-card p-1 shadow-soft">
          {(["open", "closed"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={cn("relative rounded-full px-5 py-2 text-sm font-medium capitalize", tab === t ? "text-paper" : "text-ink-2")}>
              {tab === t && <motion.span layoutId="rt-pill" className="absolute inset-0 rounded-full bg-ink" />}
              <span className="relative">{t} ({reports.filter((r) => (t === "open" ? r.status === "open" : r.status !== "open")).length})</span>
            </button>
          ))}
        </div>
      </LayoutGroup>
      <div className="mt-6">
        {shown.length === 0 ? (
          <Empty title={tab === "open" ? "No open reports" : "No closed reports"} body="Reports from renters about wrong or fake information show up here." />
        ) : (
          <ul className="space-y-3">
            <AnimatePresence mode="popLayout">
              {shown.map((r, i) => (
                <motion.li layout key={r.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ delay: i * 0.04 }} className="flex flex-col gap-4 rounded-[1.4rem] border border-line bg-card p-5 shadow-soft sm:flex-row sm:items-center">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-danger/10 text-danger"><Flag className="size-5" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{REPORT_REASONS[r.reason]}</div>
                    <div className="text-sm text-muted">
                      on{" "}
                      {r.listing ? (
                        <Link href={`/listings/${r.listing.slug}`} target="_blank" className="inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline">{r.listing.name}<ExternalLink className="size-3" /></Link>
                      ) : "a deleted listing"}{" "}
                      · <TimeAgo iso={r.created_at} />
                      {r.status !== "open" && <span className="ml-2 rounded-full bg-paper-2 px-2 py-0.5 text-xs capitalize">{r.status}</span>}
                    </div>
                    {r.details && <p className="mt-2 rounded-xl bg-paper-2/60 px-3 py-2 text-sm text-ink-2">“{r.details}”</p>}
                  </div>
                  <div className="flex gap-2">
                    {r.status === "open" ? (
                      <>
                        <button disabled={busy} onClick={() => act(r.id, "dismissed")} className="flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-sm hover:bg-paper-2"><X className="size-3.5" /> Dismiss</button>
                        <button disabled={busy} onClick={() => act(r.id, "resolved")} className="flex items-center gap-1.5 rounded-full bg-forest px-3.5 py-2 text-sm font-medium text-white hover:bg-forest-2"><Check className="size-3.5" /> Resolved</button>
                      </>
                    ) : (
                      <button disabled={busy} onClick={() => act(r.id, "open")} className="flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-sm hover:bg-paper-2"><RotateCcw className="size-3.5" /> Reopen</button>
                    )}
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
