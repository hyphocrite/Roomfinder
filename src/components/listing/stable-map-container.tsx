"use client";
import { createLeafletContext, LeafletContext, type LeafletContextInterface } from "@react-leaflet/core";
import L from "leaflet";
import { useEffect, useRef, useState } from "react";

type Props = L.MapOptions & {
  center: L.LatLngExpression;
  zoom: number;
  className?: string;
  children?: React.ReactNode;
};

/**
 * Drop-in replacement for react-leaflet's <MapContainer>.
 *
 * react-leaflet 5 destroys the Leaflet map in its effect cleanup and never recreates it. React runs
 * that cleanup without unmounting when a component is hidden and shown again: Cache Components keeps
 * visited pages alive in a hidden <Activity>, and dev mode double-runs effects. The layers then
 * re-attach to the destroyed map and crash with "this.getPane() is undefined".
 *
 * Here the map lives as long as its element is in the page. Cleanup only destroys it once the element
 * has really been removed; when a hidden page comes back, the same map is reused and resized.
 */
export function StableMapContainer({ center, zoom, className, children, ...options }: Props) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [context, setContext] = useState<LeafletContextInterface | null>(null);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    let map = mapRef.current;
    if (!map) {
      map = new L.Map(node, options);
      map.setView(center, zoom);
      mapRef.current = map;
      setContext(createLeafletContext(map));
    } else {
      // Shown again after being hidden (display: none): Leaflet must re-measure the container.
      map.invalidateSize();
    }
    const current = map;
    return () => {
      // Wait until React has finished this commit, then check whether the element is really gone.
      setTimeout(() => {
        if (!node.isConnected && mapRef.current === current) {
          current.remove();
          mapRef.current = null;
        }
      }, 0);
    };
    // Options are read once on creation, like react-leaflet's MapContainer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={nodeRef} className={className}>
      {context ? <LeafletContext value={context}>{children}</LeafletContext> : null}
    </div>
  );
}
