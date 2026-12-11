import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, BedDouble, Clock, DoorOpen, MapPin, Users } from "lucide-react";
import { PageTransition, SkeletonExit, SuspenseReveal } from "@/components/layout/page-transition";
import { Gallery } from "@/components/listing/gallery";
import { ContactCard } from "@/components/listing/contact-card";
import { DistanceList } from "@/components/listing/distance-list";
import { ListingMap } from "@/components/listing/listing-map";
import { ListingCard } from "@/components/listing/listing-card";
import { AmenityIcon } from "@/components/ui/amenity-icon";
import { Reveal } from "@/components/ui/reveal";
import { getApprovedListings, getLandmarks, getListingBySlug } from "@/lib/data";
import { distanceMeters } from "@/lib/geo";
import { GENDER_LABEL } from "@/lib/types";

// With Cache Components this must return at least one entry. When there are no listings at build
// time (empty or unreachable database) use a placeholder that renders a 404; real slugs render on demand.
const PLACEHOLDER_SLUG = "__placeholder__";

export async function generateStaticParams() {
  const listings = await getApprovedListings();
  return listings.length ? listings.map((l) => ({ slug: l.slug })) : [{ slug: PLACEHOLDER_SLUG }];
}

export async function generateMetadata({ params }: PageProps<"/listings/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const listing = slug === PLACEHOLDER_SLUG ? null : await getListingBySlug(slug);
  return listing ? { title: listing.name, description: listing.tagline ?? undefined } : { title: "Not found" };
}

export default function ListingPage({ params }: PageProps<"/listings/[slug]">) {
  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 pt-28 sm:px-6">
        <Link href="/browse" transitionTypes={["nav-back"]} className="group mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
          <span className="grid size-8 place-items-center rounded-full border border-line bg-card transition-transform duration-300 group-hover:-translate-x-1">
            <ArrowLeft className="size-4" />
          </span>
          All boarding houses
        </Link>
        <Suspense fallback={<SkeletonExit><DetailSkeleton /></SkeletonExit>}>
          <SuspenseReveal>
            <ListingDetail params={params} />
          </SuspenseReveal>
        </Suspense>
      </div>
    </PageTransition>
  );
}

async function ListingDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) notFound();
  const [listing, landmarks, all] = await Promise.all([getListingBySlug(slug), getLandmarks(), getApprovedListings()]);
  if (!listing) notFound();

  const distances = landmarks.map((lm) => ({ id: lm.id, name: lm.name, meters: distanceMeters(listing, lm) })).sort((a, b) => a.meters - b.meters);
  const dnsc = landmarks.find((l) => l.is_default) ?? landmarks[0];
  const nearby = all
    .filter((l) => l.id !== listing.id)
    .map((l) => ({ l, d: distanceMeters(l, listing) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3);

  const facts = [
    { icon: BedDouble, label: "Room types", value: listing.room_types.join(", ") || "—" },
    { icon: DoorOpen, label: "Open slots", value: listing.vacancies != null ? `${listing.vacancies} of ${listing.total_rooms ?? "?"} rooms` : "Ask the owner" },
    { icon: Users, label: "Who can stay", value: GENDER_LABEL[listing.gender_policy] },
    { icon: Clock, label: "Curfew", value: listing.curfew ?? "None" },
  ];

  return (
    <article>
      <Gallery images={listing.images} name={listing.name} listingId={listing.id} />

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <Reveal>
            <p className="flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="size-4 text-accent" />
              {listing.purok}{listing.street ? `, ${listing.street}` : ""} · New Visayas, Panabo City
            </p>
            <h1 className="mt-3 font-display text-5xl leading-[1.02] md:text-6xl">{listing.name}</h1>
            {listing.tagline && <p className="mt-3 text-xl text-muted">{listing.tagline}</p>}
          </Reveal>

          <Reveal delay={0.1}>
            <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="rounded-2xl border border-line bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft">
                  <f.icon className="size-5 text-accent" strokeWidth={1.75} />
                  <dt className="mt-3 text-xs text-muted">{f.label}</dt>
                  <dd className="mt-0.5 text-sm font-medium">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal>
            <section className="mt-12">
              <h2 className="font-display text-2xl">About this place</h2>
              <p className="mt-3 text-[17px] leading-relaxed whitespace-pre-line text-ink-2">{listing.description}</p>
            </section>
          </Reveal>

          <Reveal>
            <section className="mt-12">
              <h2 className="font-display text-2xl">Amenities</h2>
              <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {listing.amenities.map((a) => (
                  <li key={a.id} className="group flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3.5 text-sm transition-all duration-300 hover:border-accent/30">
                    <span className="grid size-9 place-items-center rounded-xl bg-paper-2 transition-all duration-300 group-hover:scale-110 group-hover:bg-accent group-hover:text-white">
                      <AmenityIcon icon={a.icon} className="size-4" />
                    </span>
                    {a.name}
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>

          <Reveal>
            <section className="mt-12">
              <h2 className="font-display text-2xl">Where it is</h2>
              {listing.landmark_note && <p className="mt-2 text-muted">{listing.landmark_note}</p>}
              <div className="mt-5 h-[380px] overflow-hidden rounded-[1.75rem] border border-line shadow-soft">
                <ListingMap
                  listings={[{ id: listing.id, slug: listing.slug, name: listing.name, lat: listing.lat, lng: listing.lng, price_min: listing.price_min, purok: listing.purok, cover: listing.images[0]?.path }]}
                  landmarks={landmarks}
                  activeId={listing.id}
                  focusLandmarkId={dnsc?.id}
                  fit={false}
                  center={{ lat: listing.lat, lng: listing.lng }}
                  zoom={16}
                />
              </div>
              <div className="mt-6 rounded-[1.75rem] border border-line bg-card p-6">
                <h3 className="mb-5 text-sm font-semibold">Distance to landmarks</h3>
                <DistanceList items={distances} />
                <p className="mt-5 text-xs text-muted">Straight-line distance; walking time is an estimate.</p>
              </div>
            </section>
          </Reveal>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Reveal delay={0.15}>
            <ContactCard listing={listing} />
          </Reveal>
        </aside>
      </div>

      {nearby.length > 0 && (
        <section className="mt-24">
          <Reveal>
            <h2 className="font-display text-3xl md:text-4xl">More boarding houses nearby</h2>
          </Reveal>
          <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {nearby.map(({ l }, i) => (
              <Reveal key={l.id} delay={i * 0.08}>
                <ListingCard listing={l} distance={dnsc ? distanceMeters(l, dnsc) : undefined} landmarkLabel={dnsc?.short_name} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function DetailSkeleton() {
  return (
    <div>
      <div className="grid h-[52vh] min-h-[340px] gap-2.5 md:grid-cols-[2fr_1fr] md:grid-rows-2">
        <div className="skeleton rounded-[1.75rem] md:row-span-2" />
        <div className="skeleton hidden rounded-[1.75rem] md:block" />
        <div className="skeleton hidden rounded-[1.75rem] md:block" />
      </div>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="skeleton h-4 w-60" />
          <div className="skeleton mt-4 h-14 w-3/4" />
          <div className="skeleton mt-4 h-6 w-1/2" />
          <div className="mt-8 grid grid-cols-4 gap-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-24" />)}</div>
        </div>
        <div className="skeleton h-80 rounded-[1.75rem]" />
      </div>
    </div>
  );
}
