import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/dashboard/frame";
import { AmenitiesPanel, LandmarksPanel } from "@/components/dashboard/settings-panels";
import { requireAdmin } from "@/lib/auth";
import { getAmenities, getLandmarks } from "@/lib/data";

export const metadata: Metadata = { title: "Amenities & landmarks · Admin" };

export default function SettingsPage() {
  return (
    <div>
      <PageHeader eyebrow="Admin" title="Amenities & landmarks" />
      <Suspense fallback={<div className="grid gap-6 xl:grid-cols-2"><div className="skeleton h-96" /><div className="skeleton h-96" /></div>}>
        <Content />
      </Suspense>
    </div>
  );
}

async function Content() {
  await requireAdmin();
  const [amenities, landmarks] = await Promise.all([getAmenities(), getLandmarks()]);
  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <AmenitiesPanel amenities={amenities} />
      <LandmarksPanel landmarks={landmarks} />
    </div>
  );
}
