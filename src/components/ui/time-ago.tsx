"use client";
import { useSyncExternalStore } from "react";
import { timeAgo } from "@/lib/format";

const subscribe = (cb: () => void) => {
  const t = setInterval(cb, 60_000);
  return () => clearInterval(t);
};

/** Relative time ("5 minutes ago") rendered only in the browser, with a stable date on the server. */
export function TimeAgo({ iso }: { iso: string }) {
  const label = useSyncExternalStore(subscribe, () => timeAgo(iso), () => null);
  return <time dateTime={iso}>{label ?? new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric", timeZone: "Asia/Manila" })}</time>;
}
