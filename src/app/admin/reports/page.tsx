import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/dashboard/frame";
import { ReportsList } from "@/components/dashboard/reports-list";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Report } from "@/lib/types";

export const metadata: Metadata = { title: "Reports · Admin" };

export default function ReportsPage() {
  return (
    <div>
      <PageHeader eyebrow="Admin" title="Reports" />
      <Suspense fallback={<div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-24" />)}</div>}>
        <Content />
      </Suspense>
    </div>
  );
}

async function Content() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("reports").select("*, listing:boarding_houses(name, slug)").order("created_at", { ascending: false });
  return <ReportsList reports={(data ?? []) as Report[]} />;
}
