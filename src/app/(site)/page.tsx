import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BadgeCheck, Compass, MapPinned, Phone, Search } from "lucide-react";
import { PageTransition, SkeletonExit, SuspenseReveal } from "@/components/layout/page-transition";
import { HeroSearch } from "@/components/home/hero-search";
import { HeroCollage, HeroCollageSkeleton } from "@/components/home/hero-collage";
import { ListingCard, ListingCardSkeleton } from "@/components/listing/listing-card";
import { MapTeaser } from "@/components/home/map-teaser";
import { Reveal, SplitText } from "@/components/ui/reveal";
import { CountUp } from "@/components/ui/count-up";
import { AmenityIcon } from "@/components/ui/amenity-icon";
import { buttonClass } from "@/components/ui/button-styles";
import { getAmenities, getApprovedListings, getLandmarks } from "@/lib/data";
import { distanceMeters, walkingMinutes } from "@/lib/geo";

export default function HomePage() {
  return (
    <PageTransition>
      <div className="grain overflow-hidden">
        {/* Hero */}
        <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 pt-32 pb-16 lg:grid-cols-[1.15fr_1fr] lg:pt-40">
          <div aria-hidden className="pointer-events-none absolute -top-40 -left-40 size-[520px] rounded-full bg-[radial-gradient(circle,rgb(224_122_79/0.18),transparent_65%)] blur-2xl" />
          <div aria-hidden className="pointer-events-none absolute top-20 right-0 size-[420px] rounded-full bg-[radial-gradient(circle,rgb(47_93_80/0.14),transparent_65%)] blur-2xl" />
          <div className="relative">
            <Reveal y={10}>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card/70 px-3 py-1.5 text-xs font-medium text-ink-2 backdrop-blur">
                <MapPinned className="size-3.5 text-accent" />
                New Visayas, Panabo City
              </span>
            </Reveal>
            <h1 className="mt-6 font-display text-[clamp(2.8rem,7vw,5.4rem)] leading-[0.98] font-normal text-ink">
              <SplitText text="Find a room" />
              <br />
              <SplitText text="you’ll love" delay={0.14} />{" "}
              <span className="relative inline-block italic text-accent">
                <SplitText text="coming home to." delay={0.28} />
              </span>
            </h1>
            <Reveal delay={0.45} y={14}>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
                Every boarding house in New Visayas in one place, with real prices, amenities, photos, and exactly how far each one is from DNSC.
              </p>
            </Reveal>
            <Reveal delay={0.6} y={14} className="mt-8">
              <Suspense fallback={<div className="skeleton h-16 w-full max-w-2xl rounded-full" />}>
                <HeroSearchData />
              </Suspense>
            </Reveal>
            <Reveal delay={0.75} y={10}>
              <Suspense fallback={<div className="mt-10 h-14" />}>
                <HeroStats />
              </Suspense>
            </Reveal>
          </div>
          <div className="relative hidden lg:block">
            <Suspense fallback={<SkeletonExit><HeroCollageSkeleton /></SkeletonExit>}>
              <SuspenseReveal>
                <HeroCollageData />
              </SuspenseReveal>
            </Suspense>
          </div>
        </section>

        {/* Amenity marquee */}
        <Suspense fallback={<div className="h-16" />}>
          <AmenityMarquee />
        </Suspense>

        {/* Featured */}
        <section className="mx-auto max-w-6xl px-6 pt-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <p className="text-sm font-medium tracking-wide text-accent uppercase">Fresh on RoomFinder</p>
              <h2 className="mt-2 font-display text-4xl md:text-5xl">Recently listed</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <Link href="/browse" transitionTypes={["nav-forward"]} className={buttonClass("secondary", "md", "group")}>
                See all boarding houses
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            <Suspense fallback={Array.from({ length: 6 }).map((_, i) => <SkeletonExit key={i}><ListingCardSkeleton /></SkeletonExit>)}>
              <FeaturedListings />
            </Suspense>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-6 pt-32">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-medium tracking-wide text-accent uppercase">How it works</p>
            <h2 className="mt-2 font-display text-4xl md:text-5xl">No more scrolling through Facebook groups.</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { icon: Search, title: "Search and filter", body: "Filter by budget, amenities, room type and how close you want to be to DNSC or other landmarks." },
              { icon: Compass, title: "See where it really is", body: "Every boarding house is pinned on the map, with walking distance to campus so you can plan your day." },
              { icon: Phone, title: "Contact the owner", body: "Call or message the owner directly using the details on each listing. No middlemen, no fees." },
            ].map((s, i) => (
              <Reveal key={s.title} delay={i * 0.1}>
                <div className="group h-full rounded-[1.75rem] border border-line bg-card p-7 shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift">
                  <div className="flex items-center justify-between">
                    <div className="grid size-12 place-items-center rounded-2xl bg-paper-2 text-ink transition-all duration-500 group-hover:rotate-[-8deg] group-hover:bg-accent group-hover:text-white">
                      <s.icon className="size-5" strokeWidth={1.75} />
                    </div>
                    <span className="font-display text-5xl text-line transition-colors duration-500 group-hover:text-sand">0{i + 1}</span>
                  </div>
                  <h3 className="mt-6 font-display text-2xl">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Map teaser */}
        <Suspense fallback={<div className="mx-auto mt-32 h-[460px] max-w-6xl px-6"><div className="skeleton h-full rounded-[2rem]" /></div>}>
          <MapTeaserData />
        </Suspense>

        {/* Owners CTA */}
        <section className="mx-auto max-w-6xl px-6 pt-32">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-card px-8 py-14 shadow-soft md:px-14">
              <div aria-hidden className="absolute -right-20 -bottom-24 size-80 animate-float rounded-full bg-[radial-gradient(circle,rgb(224_122_79/0.25),transparent_65%)]" />
              <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-forest">
                    <BadgeCheck className="size-4" /> For boarding house owners
                  </span>
                  <h2 className="mt-3 font-display text-4xl md:text-5xl">Have rooms to rent in New Visayas?</h2>
                  <p className="mt-4 max-w-lg leading-relaxed text-muted">
                    Create a free owner account, add your boarding house with photos and a map pin, and it goes live after a quick review by our admins.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 md:justify-end">
                  <Link href="/signup" className={buttonClass("primary", "lg", "group")}>
                    List your boarding house
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </div>
    </PageTransition>
  );
}

async function HeroSearchData() {
  const landmarks = await getLandmarks();
  return <HeroSearch landmarks={landmarks} />;
}

async function HeroStats() {
  const [listings, landmarks] = await Promise.all([getApprovedListings(), getLandmarks()]);
  const dnsc = landmarks.find((l) => l.is_default) ?? landmarks[0];
  const cheapest = listings.length ? Math.min(...listings.map((l) => l.price_min)) : 0;
  const closest = dnsc && listings.length ? Math.min(...listings.map((l) => walkingMinutes(distanceMeters(l, dnsc)))) : 0;
  const stats = [
    { value: listings.length, label: "boarding houses" },
    { value: cheapest, label: "lowest monthly rent", prefix: "₱" },
    { value: closest, label: `min walk to ${dnsc?.short_name ?? "campus"}`, suffix: " min" },
  ];
  return (
    <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
      {stats.map((s) => (
        <div key={s.label}>
          <dt className="sr-only">{s.label}</dt>
          <dd className="font-display text-3xl text-ink">
            <CountUp to={s.value} prefix={s.prefix} suffix={s.suffix} />
          </dd>
          <div className="text-sm text-muted">{s.label}</div>
        </div>
      ))}
    </dl>
  );
}

async function HeroCollageData() {
  const listings = await getApprovedListings();
  return <HeroCollage listings={listings.slice(0, 3)} />;
}

async function FeaturedListings() {
  const [listings, landmarks] = await Promise.all([getApprovedListings(), getLandmarks()]);
  const dnsc = landmarks.find((l) => l.is_default) ?? landmarks[0];
  return listings.slice(0, 6).map((l, i) => (
    <SuspenseReveal key={l.id}>
      <Reveal delay={(i % 3) * 0.08}>
        <ListingCard listing={l} distance={dnsc ? distanceMeters(l, dnsc) : undefined} landmarkLabel={dnsc?.short_name} priority={i < 3} />
      </Reveal>
    </SuspenseReveal>
  ));
}

async function AmenityMarquee() {
  const amenities = await getAmenities();
  const row = [...amenities, ...amenities];
  return (
    <div className="relative mt-6 border-y border-line bg-card/40 py-5 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
        {row.map((a, i) => (
          <span key={i} className="flex items-center gap-2 text-sm whitespace-nowrap text-muted">
            <AmenityIcon icon={a.icon} className="size-4 text-ink-2" />
            {a.name}
          </span>
        ))}
      </div>
    </div>
  );
}

async function MapTeaserData() {
  const [listings, landmarks] = await Promise.all([getApprovedListings(), getLandmarks()]);
  return (
    <MapTeaser
      listings={listings.map((l) => ({ id: l.id, slug: l.slug, name: l.name, lat: l.lat, lng: l.lng, price_min: l.price_min, purok: l.purok, cover: l.images[0]?.path }))}
      landmarks={landmarks}
    />
  );
}
