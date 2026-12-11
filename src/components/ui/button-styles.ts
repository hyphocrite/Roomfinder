import { cn } from "@/lib/format";

export type Variant = "primary" | "secondary" | "ghost" | "danger" | "forest";
export type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-ink-2 shadow-[0_1px_0_rgb(255_255_255/0.12)_inset,0_8px_20px_-8px_rgb(29_27_24/0.5)]",
  secondary: "bg-card text-ink border border-line hover:border-ink/25 shadow-soft",
  ghost: "text-ink-2 hover:bg-ink/5",
  danger: "bg-danger text-white hover:bg-danger/90",
  forest: "bg-forest text-white hover:bg-forest-2",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-full",
  md: "h-11 px-5 text-sm gap-2 rounded-full",
  lg: "h-13 px-7 text-base gap-2.5 rounded-full",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cn(
    "relative inline-flex select-none items-center justify-center font-medium whitespace-nowrap transition-colors duration-200 disabled:opacity-50 disabled:pointer-events-none",
    variants[variant],
    sizes[size],
    extra,
  );
}

