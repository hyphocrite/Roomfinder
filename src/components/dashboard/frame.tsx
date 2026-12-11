import { redirect } from "next/navigation";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "./sidebar";

export async function DashboardFrame({ children, adminOnly }: { children: React.ReactNode; adminOnly?: boolean }) {
  const viewer = await requireViewer(adminOnly ? "/admin" : "/dashboard");
  if (adminOnly && viewer.profile.role !== "admin") {
    redirect("/dashboard");
  }
  let pending = 0;
  let openReports = 0;
  if (viewer.profile.role === "admin") {
    const supabase = await createClient();
    const [p, r] = await Promise.all([
      supabase.from("boarding_houses").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("reports").select("id", { count: "exact", head: true }).eq("status", "open"),
    ]);
    pending = p.count ?? 0;
    openReports = r.count ?? 0;
  }
  return (
    <div className="min-h-screen lg:flex">
      <Sidebar name={viewer.profile.full_name} email={viewer.email} role={viewer.profile.role} pending={pending} openReports={openReports} />
      <div className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="min-h-screen lg:flex">
      <div className="hidden w-72 border-r border-line bg-paper-2/50 p-4 lg:block">
        <div className="skeleton h-9 w-40" />
        <div className="mt-10 space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-10" />)}</div>
      </div>
      <div className="flex-1 p-12">
        <div className="skeleton h-10 w-72" />
        <div className="mt-8 grid grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-28" />)}</div>
        <div className="mt-8 space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-24" />)}</div>
      </div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-sm font-medium text-accent">{eyebrow}</p>}
        <h1 className="mt-1 font-display text-4xl md:text-5xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}
