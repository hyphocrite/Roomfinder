"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "./logo";
import { cn } from "@/lib/format";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/browse", label: "Browse" },
  { href: "/browse?view=map", label: "Map" },
  { href: "/about", label: "About" },
];

export function NavbarLive({ auth }: { auth: React.ReactNode }) {
  return <Navbar auth={auth} pathname={usePathname()} />;
}

export function Navbar({ auth, pathname }: { auth: React.ReactNode; pathname: string }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 12);
    setHidden(y > 240 && y > prev + 4 && !open);
    if (y < prev - 4) setHidden(false);
  });

  const activeHref = pathname === "/" ? "/" : pathname.startsWith("/browse") || pathname.startsWith("/listings") ? "/browse" : pathname;

  return (
    <motion.header
      animate={{ y: hidden ? -100 : 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-[1100] px-3 pt-3 sm:px-6"
    >
      <motion.nav
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full px-3 pl-5 transition-[background-color,box-shadow,border-color] duration-500",
          scrolled || open ? "border border-line/80 bg-card/75 shadow-soft backdrop-blur-xl" : "border border-transparent",
        )}
      >
        <Logo />
        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => {
            const active = l.href === activeHref;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  transitionTypes={["nav-forward"]}
                  className={cn("relative block rounded-full px-4 py-2 text-sm font-medium transition-colors", active ? "text-paper" : "text-ink-2 hover:text-ink")}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-ink"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-2">
          <div className="hidden md:block">{auth}</div>
          <button
            onClick={() => setOpen((o) => !o)}
            className="grid size-11 place-items-center rounded-full hover:bg-ink/5 md:hidden"
            aria-label="Menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={open ? "x" : "m"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </motion.nav>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-2 max-w-6xl rounded-3xl border border-line bg-card/95 p-3 shadow-lift backdrop-blur-xl md:hidden"
          >
            {LINKS.map((l, i) => (
              <motion.div key={l.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                <Link href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-lg font-display hover:bg-paper-2">
                  {l.label}
                </Link>
              </motion.div>
            ))}
            <div className="mt-2 border-t border-line px-2 pt-3" onClick={() => setOpen(false)}>{auth}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
