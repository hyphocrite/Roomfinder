"use client";
import { motion } from "motion/react";
import { Footprints } from "lucide-react";
import { formatDistance, walkingMinutes } from "@/lib/geo";

export function DistanceList({ items }: { items: { id: number; name: string; meters: number }[] }) {
  const max = Math.max(...items.map((i) => i.meters), 1);
  return (
    <ul className="space-y-4">
      {items.map((it, i) => (
        <li key={it.id}>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="font-medium">{it.name}</span>
            <span className="flex shrink-0 items-center gap-1.5 text-muted tabular-nums">
              <Footprints className="size-3.5" /> {walkingMinutes(it.meters)} min · {formatDistance(it.meters)}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-2">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-forest to-forest-2"
              initial={{ width: 0 }}
              whileInView={{ width: `${Math.max(6, (it.meters / max) * 100)}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, delay: 0.1 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
