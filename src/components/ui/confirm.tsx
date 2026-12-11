"use client";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "./button";

export function Confirm({ open, title, body, confirmLabel = "Confirm", tone = "danger", loading, onConfirm, onClose, children }: {
  open: boolean;
  title: string;
  body?: string;
  confirmLabel?: string;
  tone?: "danger" | "primary" | "forest";
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[2500] grid place-items-center bg-ink/40 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="alertdialog"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="w-full max-w-md rounded-[1.75rem] bg-card p-6 shadow-lift"
          >
            <h3 className="font-display text-2xl">{title}</h3>
            {body && <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>}
            {children}
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
              <Button variant={tone} loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
