"use client";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { Circle, Marker, Polygon, Polyline, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { formatPeso } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { NEW_VISAYAS_CENTER } from "@/lib/geo";
import { PANABO_BOUNDARY, PANABO_BOUNDS } from "@/lib/panabo-boundary";
import { StableMapContainer } from "./stable-map-container";
import type { Landmark, Listing } from "@/lib/types";

export type MapListing = Pick<Listing, "id" | "slug" | "name" | "lat" | "lng" | "price_min" | "purok"> & { cover?: string };

export type MapProps = {
  listings?: MapListing[];
  landmarks?: Landmark[];
  activeId?: string | null;
  onHover?: (id: string | null) => void;
  focusLandmarkId?: number | null;
  radiusMeters?: number | null;
  picker?: { value: { lat: number; lng: number } | null; onChange: (v: { lat: number; lng: number }) => void };
  zoom?: number;
  center?: { lat: number; lng: number };
  interactive?: boolean;
  fit?: boolean;
};

// OpenStreetMap standard tiles: free, no API key (CARTO basemaps now require one).
const TILE = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function priceIcon(price: number, active: boolean, delay: number) {
  return L.divIcon({
    className: `rf-pin ${active ? "is-active" : ""}`,
    html: `<div class="rf-pin-inner" style="animation-delay:${delay}ms"><div style="transform:translate(-50%,-100%);position:absolute;white-space:nowrap;padding:6px 11px;border-radius:999px;font:600 12px/1 var(--font-inter),system-ui;box-shadow:0 6px 18px -6px rgba(29,27,24,.45);${active ? "background:#c0532d;color:#fff" : "background:#fffdf9;color:#1d1b18;border:1px solid #e5ddd0"}">${formatPeso(price)}</div></div>`,
    iconSize: [0, 0],
  });
}

function landmarkIcon(label: string, focus: boolean) {
  return L.divIcon({
    className: "",
    html: `<div style="position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;gap:6px">
      <span style="position:relative;display:grid;place-items:center;width:30px;height:30px;border-radius:10px;background:${focus ? "#2f5d50" : "#1d1b18"};color:#fff;box-shadow:0 6px 14px -4px rgba(0,0,0,.4)">
        ${focus ? '<span class="rf-pulse" style="position:absolute;inset:0;border-radius:10px;background:#2f5d50"></span>' : ""}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="position:relative"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
      </span>
      <span style="font:600 11px/1 var(--font-inter),system-ui;background:rgba(255,253,249,.92);padding:5px 8px;border-radius:8px;color:#1d1b18;white-space:nowrap;box-shadow:0 2px 8px -2px rgba(0,0,0,.2)">${label}</span>
    </div>`,
    iconSize: [0, 0],
  });
}

const pickIcon = L.divIcon({
  className: "",
  html: `<div class="rf-pin-inner" style="position:absolute;transform:translate(-50%,-100%)"><svg width="38" height="48" viewBox="0 0 38 48"><path d="M19 47s17-15.6 17-28A17 17 0 0 0 2 19c0 12.4 17 28 17 28z" fill="#c0532d" stroke="#fff" stroke-width="2.5"/><circle cx="19" cy="19" r="6.5" fill="#fff"/></svg></div>`,
  iconSize: [0, 0],
});

// Everything outside Panabo City is greyed out, like Google Maps' city view.
const WORLD: [number, number][] = [[-90, -180], [-90, 180], [90, 180], [90, -180]];
const OUTSIDE_PANABO: [number, number][][] = [WORLD, PANABO_BOUNDARY];
const MAX_BOUNDS = L.latLngBounds(PANABO_BOUNDS).pad(0.1);

function PanaboOutline() {
  return (
    <>
      <Polygon positions={OUTSIDE_PANABO} interactive={false} pathOptions={{ stroke: false, fillColor: "#1d1b18", fillOpacity: 0.28 }} />
      <Polyline positions={[...PANABO_BOUNDARY, PANABO_BOUNDARY[0]]} interactive={false} pathOptions={{ color: "#fffdf9", weight: 6, opacity: 0.9 }} />
      <Polyline positions={[...PANABO_BOUNDARY, PANABO_BOUNDARY[0]]} interactive={false} pathOptions={{ color: "#d93025", weight: 2.5, dashArray: "6 7", lineCap: "round" }} />
    </>
  );
}

function FitBounds({ points }: { points: { lat: number; lng: number }[] }) {
  const map = useMap();
  const key = points.map((p) => `${p.lat},${p.lng}`).join("|");
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.flyTo([points[0].lat, points[0].lng], 16, { duration: 0.9 });
      return;
    }
    map.flyToBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [60, 60], duration: 0.9, maxZoom: 16 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

function PickHandler({ onChange }: { onChange: (v: { lat: number; lng: number }) => void }) {
  useMapEvents({ click: (e) => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

export default function MapInner({
  listings = [], landmarks = [], activeId, onHover, focusLandmarkId, radiusMeters, picker, zoom = 15, center, interactive = true, fit = true,
}: MapProps) {
  const c = center ?? (picker?.value ?? NEW_VISAYAS_CENTER);
  const focus = landmarks.find((l) => l.id === focusLandmarkId);
  const fitPoints = useMemo(
    () => (fit ? [...listings.map((l) => ({ lat: l.lat, lng: l.lng })), ...(focus ? [focus] : [])] : []),
    [fit, listings, focus],
  );

  return (
    <StableMapContainer
      center={[c.lat, c.lng]}
      zoom={zoom}
      scrollWheelZoom={interactive}
      dragging={interactive}
      zoomControl={interactive}
      maxBounds={MAX_BOUNDS}
      maxBoundsViscosity={1}
      minZoom={11}
      attributionControl
      className="h-full w-full"
    >
      <TileLayer url={TILE} attribution={ATTR} maxZoom={19} />
      <PanaboOutline />
      {fit && fitPoints.length > 0 && <FitBounds points={fitPoints} />}
      {focus && radiusMeters ? (
        <Circle center={[focus.lat, focus.lng]} radius={radiusMeters} pathOptions={{ color: "#2f5d50", weight: 1.5, fillColor: "#2f5d50", fillOpacity: 0.06, dashArray: "4 6" }} />
      ) : null}
      {landmarks.map((l) => (
        <Marker key={`lm-${l.id}`} position={[l.lat, l.lng]} icon={landmarkIcon(l.short_name, l.id === focusLandmarkId)} zIndexOffset={-100} />
      ))}
      {listings.map((l, i) => (
        <Marker
          key={l.id}
          position={[l.lat, l.lng]}
          icon={priceIcon(l.price_min, l.id === activeId, i * 45)}
          zIndexOffset={l.id === activeId ? 1000 : 0}
          eventHandlers={{ mouseover: () => onHover?.(l.id), mouseout: () => onHover?.(null) }}
        >
          <Popup closeButton={false} offset={[0, -30]}>
            <Link href={`/listings/${l.slug}`} transitionTypes={["nav-forward"]} className="block !text-ink no-underline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(l.cover)} alt="" className="h-32 w-full object-cover" />
              <div className="p-3">
                <div className="font-display text-base leading-tight">{l.name}</div>
                <div className="mt-1 text-xs text-muted">{l.purok} · from {formatPeso(l.price_min)}/mo</div>
              </div>
            </Link>
          </Popup>
        </Marker>
      ))}
      {picker && <PickHandler onChange={picker.onChange} />}
      {picker?.value && (
        <Marker
          position={[picker.value.lat, picker.value.lng]}
          icon={pickIcon}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const p = (e.target as L.Marker).getLatLng();
              picker.onChange({ lat: p.lat, lng: p.lng });
            },
          }}
        />
      )}
    </StableMapContainer>
  );
}
