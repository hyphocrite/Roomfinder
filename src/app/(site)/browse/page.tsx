import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition, SkeletonExit, SuspenseReveal } from "@/components/layout/page-transition";
import { BrowseClient } from "@/components/browse/browse-client";
import { ListingCardSkeleton } from "@/components/listing/listing-card";
import { getAmenities, getApprovedListings, getLandmarks } from "@/lib/data";

export const metadata: Metadata = { title: "Browse boarding houses" };

export default function BrowsePage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-[1400px] px-4 pt-28 sm:px-6">
        <Suspense fallback={<SkeletonExit><BrowseSkeleton /></SkeletonExit>}>
          <SuspenseReveal>
            <BrowseData />
          </SuspenseReveal>
        </Suspense>
      </div>
    </PageTransition>
  );
}

async function BrowseData() {
  const [listings, amenities, landmarks] = await Promise.all([getApprovedListings(), getAmenities(), getLandmarks()]);
  return <BrowseClient listings={listings} amenities={amenities} landmarks={landmarks} />;
}

function BrowseSkeleton() {
  return (
    <div>
      <div className="skeleton h-12 w-96 max-w-full" />
      <div className="skeleton mt-3 h-5 w-64" />
      <div className="skeleton mt-8 h-16 w-full rounded-full" />
      <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => <ListingCardSkeleton key={i} />)}
      </div>
    </div>
  );
}
