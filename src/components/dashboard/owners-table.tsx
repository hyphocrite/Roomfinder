"use client";
import { TimeAgo } from "@/components/ui/time-ago";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useTransition } from "react";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { updateOwner } from "@/app/actions/admin";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/format";
import type { Profile } from "@/lib/types";

export function OwnersTable({ owners, selfId }: { owners: (Profile & { listings: number })[]; selfId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, start] = useTransition();
  const patch = (id: string, p: { is_verified?: boolean; role?: "owner" | "admin" }, msg: string) =>
    start(async () => {
      const r = await updateOwner(id, p);
      if (!r.ok) return toast({ title: r.error ?? "Failed", tone: "error" });
      toast({ title: msg, tone: "success" });
      router.refresh();
    });

  return (
    <div className="overflow-x-auto rounded-[1.5rem] border border-line bg-card shadow-soft">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs tracking-wide text-muted uppercase">
            <th className="px-5 py-3 font-medium">Name</th>
            <th className="px-5 py-3 font-medium">Role</th>
            <th className="px-5 py-3 font-medium">Listings</th>
            <th className="px-5 py-3 font-medium">Joined</th>
            <th className="px-5 py-3 font-medium">Verified owner</th>
            <th className="px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          {owners.map((o, i) => (
            <motion.tr key={o.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="border-b border-line last:border-0 hover:bg-paper-2/40">
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-paper-2 font-display">{(o.full_name || "?").charAt(0)}</span>
                  <div>
                    <div className="flex items-center gap-1 font-medium">{o.full_name || "Unnamed"} {o.is_verified && <BadgeCheck className="size-4 text-forest" />}</div>
                    <div className="text-xs text-muted">{o.phone ?? "No phone"}</div>
                  </div>
                </div>
              </td>
              <td className="px-5 py-3.5">
                <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", o.role === "admin" ? "bg-forest/10 text-forest" : "bg-paper-2 text-ink-2")}>
                  {o.role === "admin" && <ShieldCheck className="size-3" />}{o.role}
                </span>
              </td>
              <td className="px-5 py-3.5 tabular-nums">{o.listings}</td>
              <td className="px-5 py-3.5 text-muted"><TimeAgo iso={o.created_at} /></td>
              <td className="px-5 py-3.5">
                <button
                  disabled={busy}
                  onClick={() => patch(o.id, { is_verified: !o.is_verified }, o.is_verified ? "Verification removed" : "Owner verified")}
                  className={cn("relative h-6 w-11 rounded-full transition-colors duration-300", o.is_verified ? "bg-forest" : "bg-line")}
                  aria-label="Toggle verified"
                >
                  <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 32 }} className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow", o.is_verified ? "right-0.5" : "left-0.5")} />
                </button>
              </td>
              <td className="px-5 py-3.5 text-right">
                {o.id !== selfId && (
                  <button disabled={busy} onClick={() => patch(o.id, { role: o.role === "admin" ? "owner" : "admin" }, o.role === "admin" ? "Admin access removed" : "Promoted to admin")} className="text-xs font-medium text-muted underline-offset-4 hover:text-ink hover:underline">
                    {o.role === "admin" ? "Remove admin" : "Make admin"}
                  </button>
                )}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
