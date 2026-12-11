"use client";
import { AnimatePresence, motion } from "motion/react";
import { useActionState, useEffect, useState } from "react";
import { CheckCircle2, Flag, X } from "lucide-react";
import { submitReport } from "@/app/actions/public";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { REPORT_REASONS } from "@/lib/types";
import { cn } from "@/lib/format";

export function ReportDialog({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>("");
  const [state, action, pending] = useActionState(submitReport, null);

  useEffect(() => {
    if (state?.ok) {
      const t = setTimeout(() => setOpen(false), 1800);
      return () => clearTimeout(t);
    }
  }, [state]);

  return (
    <>
      <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-xs font-medium text-muted underline-offset-4 hover:text-danger hover:underline">
        <Flag className="size-3.5" /> Report incorrect or fake information
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[2500] grid place-items-center bg-ink/40 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 340, damping: 30 }}
              className="w-full max-w-md rounded-[1.75rem] bg-card p-6 shadow-lift"
            >
              <AnimatePresence mode="wait">
                {state?.ok ? (
                  <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-8 text-center">
                    <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 14 }} className="mx-auto grid size-14 place-items-center rounded-full bg-success/10 text-success">
                      <CheckCircle2 className="size-7" />
                    </motion.div>
                    <h3 className="mt-4 font-display text-2xl">Thanks for the heads-up</h3>
                    <p className="mt-1 text-sm text-muted">An admin will review this listing.</p>
                  </motion.div>
                ) : (
                  <motion.form key="form" action={action} exit={{ opacity: 0 }}>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-display text-2xl">Report this listing</h3>
                        <p className="mt-1 text-sm text-muted">Help keep RoomFinder accurate.</p>
                      </div>
                      <button type="button" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full hover:bg-paper-2" aria-label="Close"><X className="size-4" /></button>
                    </div>
                    <input type="hidden" name="listing_id" value={listingId} />
                    <input type="hidden" name="reason" value={reason} />
                    <div className="mt-5 space-y-2">
                      {Object.entries(REPORT_REASONS).map(([k, label]) => (
                        <button type="button" key={k} onClick={() => setReason(k)} className={cn("flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-all", reason === k ? "border-ink bg-paper-2" : "border-line hover:border-ink/30")}>
                          <span className={cn("grid size-4 place-items-center rounded-full border transition-colors", reason === k ? "border-ink" : "border-line")}>
                            {reason === k && <motion.span layoutId="report-dot" className="size-2 rounded-full bg-ink" />}
                          </span>
                          {label}
                        </button>
                      ))}
                    </div>
                    <textarea name="details" rows={3} maxLength={1000} placeholder="Anything else we should know? (optional)" className={cn(inputClass, "mt-4 resize-none")} />
                    {state?.error && <p className="mt-2 text-sm text-danger">{state.error}</p>}
                    <Button type="submit" className="mt-4 w-full" loading={pending} disabled={!reason}>Send report</Button>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
