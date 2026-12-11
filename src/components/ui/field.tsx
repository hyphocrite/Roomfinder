import { cn } from "@/lib/format";

export const inputClass =
  "w-full rounded-2xl border border-line bg-card px-4 py-3 text-[15px] text-ink placeholder:text-muted/70 shadow-[0_1px_0_rgb(29_27_24/0.02)] outline-none transition-[border-color,box-shadow] duration-200 focus:border-ink/40 focus:shadow-[0_0_0_4px_rgb(192_83_45/0.12)]";

export function Field({ label, hint, error, children, className }: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="flex items-baseline justify-between text-sm font-medium text-ink-2">
        {label}
        {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
      </span>
      {children}
      {error && <span className="block text-xs text-danger">{error}</span>}
    </label>
  );
}
