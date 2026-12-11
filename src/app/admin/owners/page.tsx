import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/dashboard/frame";
import { OwnersTable } from "@/components/dashboard/owners-table";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Owners · Admin" };

export default function OwnersPage() {
  return (
    <div>
      <PageHeader eyebrow="Admin" title="Owners & admins" />
      <Suspense fallback={<div className="skeleton h-96 rounded-[1.5rem]" />}>
        <Content />
      </Suspense>
    </div>
  );
}

async function Content() {
  const viewer = await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*, boarding_houses(count)").order("created_at", { ascending: false });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const owners = (data ?? []).map((p: any) => ({ ...p, listings: p.boarding_houses?.[0]?.count ?? 0 }));
  return <OwnersTable owners={owners} selfId={viewer.id} />;
}
