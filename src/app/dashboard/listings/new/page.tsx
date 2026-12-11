import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/dashboard/frame";
import { ListingForm } from "@/components/dashboard/listing-form";
import { requireViewer } from "@/lib/auth";
import { getAmenities, getLandmarks } from "@/lib/data";

export const metadata: Metadata = { title: "Add a boarding house" };

export default function NewListingPage() {
  return (
    <div>
      <PageHeader eyebrow="New listing" title="Add a boarding house" />
      <Suspense fallback={<div className="skeleton h-[520px] rounded-[1.75rem]" />}>
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  const [viewer, amenities, landmarks] = await Promise.all([requireViewer(), getAmenities(), getLandmarks()]);
  return (
    <ListingForm
      newId={crypto.randomUUID()}
      amenities={amenities}
      landmarks={landmarks}
      userId={viewer.id}
      defaults={{ contact_name: viewer.profile.full_name, contact_phone: viewer.profile.phone ?? "" }}
    />
  );
}
