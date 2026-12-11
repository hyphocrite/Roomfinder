"use client";
import dynamic from "next/dynamic";
import type { MapProps } from "./map-inner";

const MapInner = dynamic(() => import("./map-inner"), {
  ssr: false,
  loading: () => (
    <div className="skeleton grid h-full w-full place-items-center rounded-none">
      <span className="text-xs tracking-wide text-muted uppercase">Loading map…</span>
    </div>
  ),
});

export function ListingMap(props: MapProps & { className?: string }) {
  const { className, ...rest } = props;
  return (
    <div className={className ?? "h-full w-full"}>
      <MapInner {...rest} />
    </div>
  );
}

export type { MapListing } from "./map-inner";
