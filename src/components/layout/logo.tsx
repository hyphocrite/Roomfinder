import Link from "next/link";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="12" fill="#1d1b18" />
      <path d="M10 20.5 20 12l10 8.5V29a1 1 0 0 1-1 1h-5.5v-6.5h-7V30H11a1 1 0 0 1-1-1z" fill="#f7f3ec" />
      <circle cx="28.5" cy="12.5" r="3.5" fill="#e07a4f" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" transitionTypes={["nav-back"]} className="group flex items-center gap-2.5">
      <span className="transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-6 group-hover:scale-105">
        <LogoMark />
      </span>
      <span className="font-display text-[1.35rem] font-semibold tracking-tight">
        Room<span className="text-accent">Finder</span>
      </span>
    </Link>
  );
}
