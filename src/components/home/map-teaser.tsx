"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ListingMap, type MapListing } from "@/components/listing/listing-map";
import { Reveal } from "@/components/ui/reveal";
import type { Landmark } from "@/lib/types";

export function MapTeaser({ listings, landmarks }: { listings: MapListing[]; landmarks: Landmark[] }) {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-32">
      <Reveal>
        <div className="grid overflow-hidden rounded-[2rem] bg-forest text-white shadow-lift md:grid-cols-[1fr_1.3fr]">
          <div className="flex flex-col justify-between gap-10 p-10 md:p-12">
            <div>
              <p className="text-sm font-medium tracking-wide text-white/60 uppercase">Map view</p>
              <h2 className="mt-3 font-display text-4xl leading-tight md:text-5xl">See every boarding house on one map.</h2>
              <p className="mt-4 max-w-sm leading-relaxed text-white/70">
                Prices sit right on the pins. Pick a landmark like the DNSC gate and see what is within a short walk.
              </p>
            </div>
            <Link
              href="/browse?view=map"
              transitionTypes={["nav-forward"]}
              className="group inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-forest transition-transform duration-300 hover:scale-[1.03] active:scale-95"
            >
              Open the map
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="relative h-[420px] md:h-auto md:min-h-[460px]">
            <ListingMap listings={listings} landmarks={landmarks} focusLandmarkId={landmarks.find((l) => l.is_default)?.id} radiusMeters={800} interactive={false} />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-forest/60 to-transparent" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
