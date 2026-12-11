"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Copy, Eye, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { formatPeso } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { ReportDialog } from "./report-dialog";

export function ContactCard({ listing }: { listing: Listing }) {
  const [shown, setShown] = useState(false);
  const toast = useToast();
  const masked = listing.contact_phone.replace(/\d(?=(?:\D*\d){4})/g, "•");
  const tel = listing.contact_phone.replace(/[^\d+]/g, "");

  return (
    <div className="rounded-[1.75rem] border border-line bg-card p-6 shadow-lift">
      <div className="flex items-baseline gap-1.5">
        <span className="font-display text-4xl">{formatPeso(listing.price_min)}</span>
        {listing.price_max !== listing.price_min && <span className="text-muted">– {formatPeso(listing.price_max)}</span>}
      </div>
      <p className="text-sm text-muted">per month, depending on the room</p>

      <div className="my-5 h-px bg-line" />

      <div className="flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-full bg-forest font-display text-lg text-white">{listing.contact_name.charAt(0)}</div>
        <div>
          <div className="font-medium">{listing.contact_name}</div>
          <div className="text-xs text-muted">Owner / caretaker</div>
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        <AnimatePresence mode="wait" initial={false}>
          {shown ? (
            <motion.div key="shown" initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0 }} className="flex gap-2">
              <a href={`tel:${tel}`} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ink text-sm font-semibold text-paper transition hover:bg-ink-2">
                <Phone className="size-4" /> {listing.contact_phone}
              </a>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={async () => {
                  await navigator.clipboard?.writeText(listing.contact_phone);
                  toast({ title: "Number copied", tone: "success" });
                }}
                className="grid size-12 place-items-center rounded-full border border-line hover:bg-paper-2"
                aria-label="Copy number"
              >
                <Copy className="size-4" />
              </motion.button>
            </motion.div>
          ) : (
            <motion.button
              key="hidden"
              exit={{ opacity: 0, y: -8 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShown(true)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgb(192_83_45/0.8)] transition hover:brightness-105"
            >
              <Eye className="size-4" /> Show contact number <span className="font-normal opacity-70">{masked}</span>
            </motion.button>
          )}
        </AnimatePresence>
        {listing.contact_facebook && (
          <a
            href={listing.contact_facebook.startsWith("http") ? listing.contact_facebook : `https://${listing.contact_facebook}`}
            target="_blank"
            rel="noreferrer"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-line text-sm font-medium transition hover:bg-paper-2"
          >
            <MessageCircle className="size-4" /> Message on Facebook
          </a>
        )}
      </div>

      <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-muted">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-forest" />
        RoomFinder only lists boarding houses. Visit in person before paying any deposit.
      </p>
      <div className="mt-4 border-t border-line pt-4">
        <ReportDialog listingId={listing.id} />
      </div>
    </div>
  );
}
