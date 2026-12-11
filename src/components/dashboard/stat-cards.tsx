"use client";
import { motion } from "motion/react";
import { CountUp } from "@/components/ui/count-up";
import { cn } from "@/lib/format";

const TONES = { success: "bg-success", warning: "bg-warning", danger: "bg-danger", muted: "bg-muted", accent: "bg-accent", forest: "bg-forest" } as const;

export function StatCards({ stats }: { stats: { label: string; value: number; tone: keyof typeof TONES; hint?: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.07, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -3 }}
          className="relative overflow-hidden rounded-[1.4rem] border border-line bg-card p-5 shadow-soft"
        >
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className={cn("size-2 rounded-full", TONES[s.tone])} />
            {s.label}
          </div>
          <div className="mt-3 font-display text-4xl"><CountUp to={s.value} duration={1.1} /></div>
          {s.hint && <div className="mt-1 text-xs text-muted">{s.hint}</div>}
        </motion.div>
      ))}
    </div>
  );
}
