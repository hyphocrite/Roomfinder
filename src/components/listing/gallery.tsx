"use client";
import { AnimatePresence, motion } from "motion/react";
import { ViewTransition, useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { imageUrl } from "@/lib/images";
import type { ListingImage } from "@/lib/types";

export function Gallery({ images, name, listingId }: { images: ListingImage[]; name: string; listingId: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const n = images.length;

  const go = useCallback((d: number) => {
    setDir(d);
    setOpen((i) => (i === null ? i : (i + d + n) % n));
  }, [n]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, go]);

  const [first, ...rest] = images;
  return (
    <>
      <div className="grid h-[52vh] min-h-[340px] gap-2.5 md:grid-cols-[2fr_1fr] md:grid-rows-2">
        <button onClick={() => setOpen(0)} className="group relative overflow-hidden rounded-[1.75rem] md:row-span-2">
          <ViewTransition name={`cover-${listingId}`} share="morph" default="none">
            <Photo path={first?.path} alt={name} eager className="h-full w-full" imgClassName="group-hover:scale-[1.04] !duration-[1400ms]" />
          </ViewTransition>
          <span className="absolute right-4 bottom-4 flex items-center gap-1.5 rounded-full bg-card/90 px-3.5 py-2 text-xs font-medium opacity-0 shadow-soft backdrop-blur transition-all duration-300 group-hover:opacity-100">
            <Expand className="size-3.5" /> View {n} photos
          </span>
        </button>
        {rest.slice(0, 2).map((img, i) => (
          <motion.button
            key={img.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => setOpen(i + 1)}
            className="group relative hidden overflow-hidden rounded-[1.75rem] md:block"
          >
            <Photo path={img.path} alt={`${name} photo ${i + 2}`} className="h-full w-full" imgClassName="group-hover:scale-[1.06] !duration-[1400ms]" />
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            className="fixed inset-0 z-[3000] flex items-center justify-center bg-ink/92 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <button className="absolute top-5 right-5 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close" onClick={() => setOpen(null)}>
              <X className="size-5" />
            </button>
            <div className="absolute top-6 left-6 text-sm text-white/70 tabular-nums">{open + 1} / {n}</div>
            <div className="relative h-[78vh] w-[92vw] max-w-6xl" onClick={(e) => e.stopPropagation()}>
              <AnimatePresence initial={false} custom={dir} mode="popLayout">
                <motion.img
                  key={open}
                  src={imageUrl(images[open].path)}
                  alt={`${name} photo ${open + 1}`}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({ x: d * 120, opacity: 0, scale: 0.96 }),
                    center: { x: 0, opacity: 1, scale: 1 },
                    exit: (d: number) => ({ x: d * -120, opacity: 0, scale: 0.96 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.6}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -80) go(1);
                    else if (info.offset.x > 80) go(-1);
                  }}
                  className="absolute inset-0 h-full w-full cursor-grab rounded-3xl object-contain active:cursor-grabbing"
                />
              </AnimatePresence>
            </div>
            {n > 1 && (
              <>
                <button onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-4 grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:scale-110 hover:bg-white/20" aria-label="Previous">
                  <ChevronLeft className="size-5" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-4 grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:scale-110 hover:bg-white/20" aria-label="Next">
                  <ChevronRight className="size-5" />
                </button>
                <div className="absolute bottom-6 flex gap-2" onClick={(e) => e.stopPropagation()}>
                  {images.map((img, i) => (
                    <button key={img.id} onClick={() => { setDir(i > open ? 1 : -1); setOpen(i); }} className="relative h-12 w-16 overflow-hidden rounded-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imageUrl(img.path)} alt="" className="h-full w-full object-cover" />
                      {i === open && <motion.span layoutId="thumb-ring" className="absolute inset-0 rounded-lg ring-2 ring-white" />}
                      {i !== open && <span className="absolute inset-0 bg-ink/50" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
