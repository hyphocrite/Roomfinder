"use client";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { Photo } from "@/components/ui/photo";
import { formatPeso } from "@/lib/format";
import type { Listing } from "@/lib/types";

export function HeroCollage({ listings }: { listings: Listing[] }) {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 600], [0, -80]);
  const y2 = useTransform(scrollY, [0, 600], [0, -30]);
  const y3 = useTransform(scrollY, [0, 600], [0, -130]);
  const [a, b, c] = listings;
  if (!a) return null;
  const card = (l: Listing, cls: string, y: typeof y1, delay: number, rotate: number) => (
    <motion.div style={{ y }} className={cls}>
      <motion.div
        initial={{ opacity: 0, y: 40, rotate: rotate * 2, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, rotate, scale: 1 }}
        transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ rotate: 0, scale: 1.04, transition: { type: "spring", stiffness: 300, damping: 20 } }}
      >
        <Link href={`/listings/${l.slug}`} transitionTypes={["nav-forward"]} className="block rounded-[1.5rem] bg-card p-2 shadow-lift">
          <Photo path={l.images[0]?.path} alt={l.name} eager className="aspect-[4/5] rounded-[1.1rem]" />
          <div className="flex items-center justify-between px-2 pt-2.5 pb-1">
            <span className="truncate font-display text-sm">{l.name}</span>
            <span className="text-xs font-semibold text-accent">{formatPeso(l.price_min)}</span>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
  return (
    <div className="relative h-[520px] w-full">
      {card(a, "absolute right-[8%] top-0 w-[56%] z-20", y1, 0.35, 3)}
      {b && card(b, "absolute left-0 top-[24%] w-[46%] z-10", y2, 0.5, -5)}
      {c && card(c, "absolute right-0 bottom-0 w-[40%] z-30", y3, 0.65, 6)}
      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.1, type: "spring", stiffness: 260, damping: 18 }}
        className="absolute bottom-[14%] left-[6%] z-40 flex items-center gap-2.5 rounded-2xl border border-line bg-card/95 px-4 py-3 shadow-lift backdrop-blur"
      >
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-success" />
        </span>
        <span className="text-xs font-medium">Slots open near DNSC</span>
      </motion.div>
    </div>
  );
}

export function HeroCollageSkeleton() {
  return (
    <div className="relative h-[520px] w-full">
      <div className="skeleton absolute right-[8%] top-0 h-[78%] w-[56%] rounded-[1.5rem]" />
      <div className="skeleton absolute left-0 top-[24%] h-[62%] w-[46%] rounded-[1.5rem]" />
    </div>
  );
}
