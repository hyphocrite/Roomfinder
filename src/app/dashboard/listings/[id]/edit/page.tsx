import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/dashboard/frame";
import { ListingForm } from "@/components/dashboard/listing-form";
import { requireViewer } from "@/lib/auth";
import { getAmenities, getLandmarks } from "@/lib/data";
import { getEditableListing } from "@/lib/listing-queries";

export const metadata: Metadata = { title: "Edit listing" };

export default function EditListingPage({ params }: PageProps<"/dashboard/listings/[id]/edit">) {
  return (
    <Suspense fallback={<div><div className="skeleton mb-10 h-14 w-96" /><div className="skeleton h-[520px] rounded-[1.75rem]" /></div>}>
      <Form params={params} />
    </Suspense>
  );
}

async function Form({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [viewer, listing, amenities, landmarks] = await Promise.all([requireViewer(), getEditableListing(id), getAmenities(), getLandmarks()]);
  if (!listing) notFound();
  return (
    <div>
      <PageHeader eyebrow="Edit listing" title={listing.name} />
      <ListingForm
        listing={listing}
        amenities={amenities}
        landmarks={landmarks}
        userId={viewer.id}
        defaults={{ contact_name: viewer.profile.full_name, contact_phone: viewer.profile.phone ?? "" }}
      />
    </div>
  );
}
