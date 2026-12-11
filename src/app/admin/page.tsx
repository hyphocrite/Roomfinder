import { TimeAgo } from "@/components/ui/time-ago";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Flag } from "lucide-react";
import { PageHeader } from "@/components/dashboard/frame";
import { StatCards } from "@/components/dashboard/stat-cards";
import { BarList } from "@/components/dashboard/bar-list";
import { Photo } from "@/components/ui/photo";
import { StatusBadge } from "@/components/ui/badge";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAllListingsForAdmin } from "@/lib/listing-queries";
import { formatPeso } from "@/lib/format";
import { REPORT_REASONS, type Report } from "@/lib/types";

export const metadata: Metadata = { title: "Admin overview" };

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="space-y-6"><div className="skeleton h-14 w-80" /><div className="grid grid-cols-4 gap-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28" />)}</div><div className="skeleton h-80" /></div>}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const viewer = await requireAdmin();
  const supabase = await createClient();
  const [listings, reportsRes, ownersRes] = await Promise.all([
    getAllListingsForAdmin(),
    supabase.from("reports").select("*, listing:boarding_houses(name, slug)").order("created_at", { ascending: false }).limit(5),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "owner"),
  ]);
  const reports = (reportsRes.data ?? []) as Report[];
  const live = listings.filter((l) => l.status === "approved");
  const pending = listings.filter((l) => l.status === "pending");
  const openReports = reports.filter((r) => r.status === "open").length;
  const avg = live.length ? Math.round(live.reduce((s, l) => s + l.price_min, 0) / live.length) : 0;

  const byPurok = Object.entries(
    live.reduce<Record<string, number>>((acc, l) => ((acc[l.purok] = (acc[l.purok] ?? 0) + 1), acc), {}),
  )
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([label, value]) => ({ label, value }));

  return (
    <div>
      <PageHeader eyebrow={`Welcome back, ${viewer.profile.full_name.split(" ")[0] || "admin"}`} title="Overview" />
      <StatCards
        stats={[
          { label: "Live listings", value: live.length, tone: "success", hint: `Avg. starting rent ${formatPeso(avg)}` },
          { label: "Waiting for review", value: pending.length, tone: "warning" },
          { label: "Open reports", value: openReports, tone: "danger" },
          { label: "Owner accounts", value: ownersRes.count ?? 0, tone: "forest" },
        ]}
      />

      <div className="mt-10 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <section className="rounded-[1.5rem] border border-line bg-card p-6 shadow-soft">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-2xl">Review queue</h2>
            <Link href="/admin/listings?tab=pending" className="group flex items-center gap-1 text-sm font-medium text-accent">
              Open queue <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          {pending.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">Nothing waiting. Nice work.</p>
          ) : (
            <ul className="space-y-2">
              {pending.slice(0, 5).map((l) => (
                <li key={l.id}>
                  <Link href="/admin/listings?tab=pending" className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-paper-2/60">
                    <Photo path={l.images[0]?.path} alt="" className="size-12 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{l.name}</div>
                      <div className="text-xs text-muted">by {l.owner?.full_name ?? "—"} · <TimeAgo iso={l.updated_at} /></div>
                    </div>
                    <StatusBadge status={l.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[1.5rem] border border-line bg-card p-6 shadow-soft">
          <h2 className="mb-1 font-display text-2xl">Live listings by purok</h2>
          <p className="mb-5 text-sm text-muted">Where boarding houses are concentrated</p>
          <BarList items={byPurok} />
        </section>
      </div>

      <section className="mt-6 rounded-[1.5rem] border border-line bg-card p-6 shadow-soft">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-2xl">Latest reports</h2>
          <Link href="/admin/reports" className="group flex items-center gap-1 text-sm font-medium text-accent">
            All reports <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        {reports.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No reports yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {reports.map((r) => (
              <li key={r.id} className="flex items-center gap-3 py-3 text-sm">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-danger/10 text-danger"><Flag className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{REPORT_REASONS[r.reason]} · {r.listing?.name}</div>
                  {r.details && <div className="truncate text-muted">{r.details}</div>}
                </div>
                <span className="text-xs text-muted"><TimeAgo iso={r.created_at} /></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
