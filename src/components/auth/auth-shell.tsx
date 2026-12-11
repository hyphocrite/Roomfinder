"use client";
import { motion } from "motion/react";
import { Logo } from "@/components/layout/logo";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-forest lg:block">
        <motion.div
          aria-hidden
          className="absolute -top-32 -left-32 size-[560px] rounded-full bg-[radial-gradient(circle,rgb(224_122_79/0.55),transparent_60%)] blur-2xl"
          animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="absolute -right-24 -bottom-24 size-[480px] rounded-full bg-[radial-gradient(circle,rgb(233_220_197/0.35),transparent_60%)] blur-2xl"
          animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <svg className="absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden>
          <defs>
            <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="white" strokeWidth="1" /></pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="[&_span]:!text-white [&_rect]:fill-white [&_path]:fill-forest"><Logo /></div>
          <motion.blockquote initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            <p className="font-display text-4xl leading-tight">“Owners list once. Students find them in seconds, right on the map.”</p>
            <footer className="mt-6 text-sm text-white/60">RoomFinder · New Visayas, Panabo City</footer>
          </motion.blockquote>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm"
        >
          <div className="mb-10 lg:hidden"><Logo /></div>
          <h1 className="font-display text-4xl">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}
