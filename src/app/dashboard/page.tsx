import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/dashboard/frame";
import { MyListings } from "@/components/dashboard/my-listings";
import { StatCards } from "@/components/dashboard/stat-cards";
import { buttonClass } from "@/components/ui/button-styles";
import { requireViewer } from "@/lib/auth";
import { getMyListings } from "@/lib/listing-queries";

export const metadata: Metadata = { title: "My listings" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="space-y-4"><div className="skeleton h-12 w-80" /><div className="skeleton h-28" /><div className="skeleton h-40" /></div>}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const viewer = await requireViewer();
  const listings = await getMyListings(viewer.id);
  const first = viewer.profile.full_name.split(" ")[0] || "there";
  const count = (s: string) => listings.filter((l) => l.status === s).length;
  return (
    <div>
      <PageHeader eyebrow={`Hello, ${first}`} title="Your boarding houses">
        <Link href="/dashboard/listings/new" className={buttonClass("primary", "md", "group")}>
          <Plus className="size-4 transition-transform duration-300 group-hover:rotate-90" /> Add a boarding house
        </Link>
      </PageHeader>
      <StatCards
        stats={[
          { label: "Live", value: count("approved"), tone: "success" },
          { label: "In review", value: count("pending"), tone: "warning" },
          { label: "Needs changes", value: count("rejected"), tone: "danger" },
          { label: "Hidden", value: count("archived"), tone: "muted" },
        ]}
      />
      <div className="mt-10">
        <MyListings listings={listings} />
      </div>
    </div>
  );
}
