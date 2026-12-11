"use client";
import Link from "next/link";
import { ViewTransition } from "react";
import { Footprints, MapPin } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { AmenityIcon } from "@/components/ui/amenity-icon";
import { formatPeso } from "@/lib/format";
import { formatDistance, walkingMinutes } from "@/lib/geo";
import { GENDER_LABEL, type Listing } from "@/lib/types";

export function ListingCard({ listing, distance, landmarkLabel, onHover, priority }: {
  listing: Listing;
  distance?: number;
  landmarkLabel?: string;
  onHover?: (id: string | null) => void;
  priority?: boolean;
}) {
  const cover = listing.images[0]?.path;
  return (
    <Link
      href={`/listings/${listing.slug}`}
      transitionTypes={["nav-forward"]}
      onMouseEnter={() => onHover?.(listing.id)}
      onMouseLeave={() => onHover?.(null)}
      className="group block rounded-[1.6rem] focus-visible:outline-offset-4"
    >
      <div className="relative">
        <ViewTransition name={`cover-${listing.id}`} share="morph" default="none">
          <Photo
            path={cover}
            alt={listing.name}
            eager={priority}
            className="aspect-[4/3] rounded-[1.4rem] shadow-soft transition-shadow duration-500 group-hover:shadow-lift"
            imgClassName="group-hover:scale-[1.06] !duration-[1200ms]"
          />
        </ViewTransition>
        <div className="pointer-events-none absolute inset-0 rounded-[1.4rem] bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {listing.vacancies != null && listing.vacancies > 0 ? (
            <span className="rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-semibold text-forest shadow-soft backdrop-blur">
              {listing.vacancies} {listing.vacancies === 1 ? "slot" : "slots"} open
            </span>
          ) : (
            <span className="rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-semibold text-muted shadow-soft backdrop-blur">Full for now</span>
          )}
          {listing.gender_policy !== "mixed" && (
            <span className="rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium text-ink-2 shadow-soft backdrop-blur">
              {GENDER_LABEL[listing.gender_policy]}
            </span>
          )}
        </div>
        {distance != null && (
          <div className="absolute bottom-3 left-3 flex translate-y-1 items-center gap-1.5 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-medium text-paper opacity-90 backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            <Footprints className="size-3" />
            {walkingMinutes(distance)} min walk to {landmarkLabel}
          </div>
        )}
      </div>
      <div className="px-1.5 pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg leading-snug font-medium text-ink transition-colors group-hover:text-accent">{listing.name}</h3>
          <div className="shrink-0 text-right">
            <div className="text-[15px] font-semibold">{formatPeso(listing.price_min)}</div>
            <div className="text-[11px] text-muted">/ month</div>
          </div>
        </div>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
          <MapPin className="size-3.5" />
          {listing.purok}
          {distance != null && <span className="text-muted/70">· {formatDistance(distance)}</span>}
        </p>
        <div className="mt-3 flex items-center gap-1.5">
          {listing.amenities.slice(0, 5).map((a) => (
            <span key={a.id} title={a.name} className="grid size-7 place-items-center rounded-full bg-paper-2 text-ink-2 transition-transform duration-300 group-hover:-translate-y-0.5">
              <AmenityIcon icon={a.icon} className="size-3.5" />
            </span>
          ))}
          {listing.amenities.length > 5 && <span className="text-xs text-muted">+{listing.amenities.length - 5}</span>}
        </div>
      </div>
    </Link>
  );
}

export function ListingCardSkeleton() {
  return (
    <div>
      <div className="skeleton aspect-[4/3] rounded-[1.4rem]" />
      <div className="mt-4 flex justify-between gap-4 px-1.5">
        <div className="skeleton h-5 w-2/3" />
        <div className="skeleton h-5 w-16" />
      </div>
      <div className="skeleton mx-1.5 mt-2 h-4 w-1/3" />
      <div className="mt-3 flex gap-1.5 px-1.5">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton size-7 rounded-full" />)}
      </div>
    </div>
  );
}
