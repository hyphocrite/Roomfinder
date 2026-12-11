"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { GraduationCap, Search, Wallet } from "lucide-react";
import type { Landmark } from "@/lib/types";

export function HeroSearch({ landmarks }: { landmarks: Landmark[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [lm, setLm] = useState(String(landmarks.find((l) => l.is_default)?.id ?? landmarks[0]?.id ?? ""));
  const [budget, setBudget] = useState("");
  const [focused, setFocused] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (lm) p.set("near", lm);
    if (budget) p.set("max", budget);
    router.push(`/browse?${p.toString()}`, { transitionTypes: ["nav-forward"] });
  }

  return (
    <motion.form
      onSubmit={submit}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      animate={{ scale: focused ? 1.015 : 1, boxShadow: focused ? "0 2px 4px rgb(29 27 24 / 0.05), 0 30px 60px -20px rgb(29 27 24 / 0.3)" : "0 1px 2px rgb(29 27 24 / 0.04), 0 8px 24px -8px rgb(29 27 24 / 0.10)" }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className="flex w-full max-w-2xl flex-col gap-1 rounded-[1.75rem] border border-line bg-card p-2 sm:flex-row sm:items-center sm:rounded-full"
    >
      <label className="flex flex-1 items-center gap-3 rounded-full px-4 py-2.5 transition-colors hover:bg-paper-2/60">
        <Search className="size-4 shrink-0 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, purok or street" className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted/80" />
      </label>
      <div className="hidden h-8 w-px bg-line sm:block" />
      <label className="flex items-center gap-2.5 rounded-full px-4 py-2.5 transition-colors hover:bg-paper-2/60">
        <GraduationCap className="size-4 shrink-0 text-muted" />
        <select value={lm} onChange={(e) => setLm(e.target.value)} className="w-full appearance-none bg-transparent text-[15px] outline-none sm:w-32">
          {landmarks.map((l) => <option key={l.id} value={l.id}>Near {l.short_name}</option>)}
        </select>
      </label>
      <div className="hidden h-8 w-px bg-line sm:block" />
      <label className="flex items-center gap-2.5 rounded-full px-4 py-2.5 transition-colors hover:bg-paper-2/60">
        <Wallet className="size-4 shrink-0 text-muted" />
        <select value={budget} onChange={(e) => setBudget(e.target.value)} className="w-full appearance-none bg-transparent text-[15px] outline-none sm:w-28">
          <option value="">Any budget</option>
          <option value="1500">≤ ₱1,500</option>
          <option value="2500">≤ ₱2,500</option>
          <option value="3500">≤ ₱3,500</option>
          <option value="5000">≤ ₱5,000</option>
        </select>
      </label>
      <motion.button
        whileTap={{ scale: 0.94 }}
        whileHover={{ scale: 1.03 }}
        className="flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgb(192_83_45/0.8)]"
      >
        <Search className="size-4" /> Search
      </motion.button>
    </motion.form>
  );
}
