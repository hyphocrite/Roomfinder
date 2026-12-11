"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useState } from "react";
import { BarChart3, Building2, ExternalLink, Flag, LayoutDashboard, LogOut, Menu, Plus, Settings, ShieldCheck, Users, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { signOut } from "@/app/actions/auth";
import { cn } from "@/lib/format";

type Item = { href: string; label: string; icon: typeof Plus; badge?: number; exact?: boolean };

export function Sidebar({ name, email, role, pending, openReports }: { name: string; email: string; role: "owner" | "admin"; pending: number; openReports: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const owner: Item[] = [
    { href: "/dashboard", label: "My listings", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/listings/new", label: "Add a boarding house", icon: Plus },
  ];
  const admin: Item[] = [
    { href: "/admin", label: "Overview", icon: BarChart3, exact: true },
    { href: "/admin/listings", label: "Listings", icon: Building2, badge: pending },
    { href: "/admin/reports", label: "Reports", icon: Flag, badge: openReports },
    { href: "/admin/owners", label: "Owners", icon: Users },
    { href: "/admin/settings", label: "Amenities & landmarks", icon: Settings },
  ];
  const isActive = (i: Item) => (i.exact ? pathname === i.href : pathname.startsWith(i.href));

  const nav = (
    <nav className="flex h-full flex-col">
      <div className="px-3 pt-2 pb-8"><Logo /></div>
      {role === "admin" && (
        <Group title="Admin">
          {admin.map((i) => <NavItem key={i.href} item={i} active={isActive(i)} onClick={() => setOpen(false)} />)}
        </Group>
      )}
      <Group title={role === "admin" ? "My own listings" : "Owner"}>
        {owner.map((i) => <NavItem key={i.href} item={i} active={isActive(i)} onClick={() => setOpen(false)} />)}
      </Group>
      <div className="mt-auto space-y-2 pt-6">
        <Link href="/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted hover:bg-ink/5 hover:text-ink">
          <ExternalLink className="size-4" /> View public site
        </Link>
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-full bg-forest font-display text-white">{(name || email).charAt(0).toUpperCase()}</div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 truncate text-sm font-medium">
              {name || "Owner"} {role === "admin" && <ShieldCheck className="size-3.5 text-forest" />}
            </div>
            <div className="truncate text-xs text-muted">{email}</div>
          </div>
          <form action={signOut}>
            <button className="grid size-8 place-items-center rounded-full text-muted transition hover:bg-danger/10 hover:text-danger" aria-label="Sign out" title="Sign out">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </nav>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-line bg-paper-2/50 p-4 lg:block">{nav}</aside>
      <div className="sticky top-0 z-50 flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-full hover:bg-ink/5" aria-label="Open menu"><Menu className="size-5" /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-[1500] lg:hidden">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-ink/30" onClick={() => setOpen(false)} />
          <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} transition={{ type: "spring", stiffness: 320, damping: 34 }} className="absolute inset-y-0 left-0 w-80 bg-paper p-4 shadow-lift">
            <button onClick={() => setOpen(false)} className="absolute top-4 right-4 grid size-9 place-items-center rounded-full hover:bg-ink/5" aria-label="Close"><X className="size-4" /></button>
            {nav}
          </motion.div>
        </div>
      )}
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <div className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-muted uppercase">{title}</div>
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

function NavItem({ item, active, onClick }: { item: Item; active: boolean; onClick: () => void }) {
  return (
    <li>
      <Link href={item.href} onClick={onClick} className={cn("relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors", active ? "text-ink" : "text-ink-2/80 hover:text-ink")}>
        {active && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-xl border border-line bg-card shadow-soft" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
        <item.icon className={cn("relative size-4", active && "text-accent")} />
        <span className="relative flex-1">{item.label}</span>
        {!!item.badge && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="relative grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">
            {item.badge}
          </motion.span>
        )}
      </Link>
    </li>
  );
}
