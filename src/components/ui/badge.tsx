import { cn } from "@/lib/format";
import type { ListingStatus } from "@/lib/types";

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border border-line bg-card/80 px-2.5 py-0.5 text-xs font-medium text-ink-2 backdrop-blur", className)}>
      {children}
    </span>
  );
}

const STATUS: Record<ListingStatus, { label: string; cls: string; dot: string }> = {
  approved: { label: "Live", cls: "bg-success/10 text-success border-success/20", dot: "bg-success" },
  pending: { label: "In review", cls: "bg-warning/10 text-warning border-warning/25", dot: "bg-warning animate-pulse" },
  rejected: { label: "Needs changes", cls: "bg-danger/10 text-danger border-danger/20", dot: "bg-danger" },
  archived: { label: "Hidden", cls: "bg-ink/5 text-muted border-line", dot: "bg-muted" },
};

export function StatusBadge({ status }: { status: ListingStatus }) {
  const s = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", s.cls)}>
      <span className={cn("size-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}
