import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/dashboard/frame";
import { AdminListings } from "@/components/dashboard/admin-listings";
import { requireAdmin } from "@/lib/auth";
import { getLandmarks } from "@/lib/data";
import { getAllListingsForAdmin } from "@/lib/listing-queries";

export const metadata: Metadata = { title: "Listings · Admin" };

export default function AdminListingsPage({ searchParams }: PageProps<"/admin/listings">) {
  return (
    <div>
      <PageHeader eyebrow="Admin" title="Listings" />
      <Suspense fallback={<div className="space-y-2"><div className="skeleton h-12" />{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-20" />)}</div>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const [{ tab }, listings, landmarks] = await Promise.all([searchParams, getAllListingsForAdmin(), getLandmarks()]);
  return <AdminListings listings={listings} landmarks={landmarks} initialTab={typeof tab === "string" ? tab : undefined} />;
}
