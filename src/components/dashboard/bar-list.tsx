"use client";
import { motion } from "motion/react";

export function BarList({ items }: { items: { label: string; value: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  if (!items.length) return <p className="py-8 text-center text-sm text-muted">No live listings yet.</p>;
  return (
    <ul className="space-y-3">
      {items.map((it, i) => (
        <li key={it.label} className="grid grid-cols-[88px_1fr_24px] items-center gap-3 text-sm">
          <span className="truncate text-ink-2">{it.label}</span>
          <span className="h-6 overflow-hidden rounded-md bg-paper-2">
            <motion.span
              className="block h-full rounded-md bg-forest"
              initial={{ width: 0 }}
              animate={{ width: `${(it.value / max) * 100}%` }}
              transition={{ duration: 0.9, delay: 0.1 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
            />
          </span>
          <span className="text-right font-medium tabular-nums">{it.value}</span>
        </li>
      ))}
    </ul>
  );
}
