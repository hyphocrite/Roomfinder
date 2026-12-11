const R = 6371000;

export function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(m: number) {
  if (m < 1000) return `${Math.round(m / 10) * 10} m`;
  return `${(m / 1000).toFixed(1)} km`;
}

/** Rough walking time at ~4.8 km/h, with a 1.25x detour factor for streets. */
export function walkingMinutes(m: number) {
  return Math.max(1, Math.round((m * 1.25) / 80));
}

export const NEW_VISAYAS_CENTER = { lat: 7.3115, lng: 125.6698 };
export const NEW_VISAYAS_BOUNDS = { minLat: 7.28, maxLat: 7.34, minLng: 125.64, maxLng: 125.7 };
