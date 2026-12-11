import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Ban, Eye, MapPinned, ShieldCheck } from "lucide-react";
import { PageTransition } from "@/components/layout/page-transition";
import { Reveal, SplitText } from "@/components/ui/reveal";
import { buttonClass } from "@/components/ui/button-styles";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl px-6 pt-36">
        <p className="text-sm font-medium tracking-wide text-accent uppercase">About RoomFinder</p>
        <h1 className="mt-3 font-display text-[clamp(2.6rem,6vw,4.5rem)] leading-[1.02]">
          <SplitText text="Boarding house listings used to be scattered everywhere." />
        </h1>
        <Reveal delay={0.4}>
          <p className="mt-8 text-xl leading-relaxed text-muted">
            Students and workers in New Visayas, Panabo City had to piece together Facebook group posts, flyers and word of mouth to find a place to stay, with no single map showing where each boarding house actually is. RoomFinder puts them all in one place.
          </p>
        </Reveal>
        <div className="mt-16 grid gap-5 sm:grid-cols-2">
          {[
            { icon: MapPinned, t: "Focused on New Visayas", b: "We cover one barangay well instead of a whole city badly. Every pin is checked against the map." },
            { icon: Eye, t: "Display only", b: "RoomFinder shows listings and owner contact details. Bookings, deposits and payments happen directly with the owner." },
            { icon: ShieldCheck, t: "Reviewed by admins", b: "Owners can add and edit their own boarding houses, but nothing goes live until an admin approves it." },
            { icon: Ban, t: "Report bad info", b: "See a wrong price or a place that no longer exists? Report it from the listing page and an admin will follow up." },
          ].map((f, i) => (
            <Reveal key={f.t} delay={i * 0.08}>
              <div className="h-full rounded-[1.75rem] border border-line bg-card p-7 shadow-soft">
                <f.icon className="size-6 text-accent" strokeWidth={1.75} />
                <h2 className="mt-5 font-display text-2xl">{f.t}</h2>
                <p className="mt-2 leading-relaxed text-muted">{f.b}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="mt-16 rounded-[1.75rem] bg-ink p-10 text-paper">
            <p className="text-sm tracking-wide text-paper/60 uppercase">IT 415 Final Project</p>
            <p className="mt-3 font-display text-3xl">Built by Kent Adrian D. Ballares, John Philip S. Paller and Filbert B. Dawal.</p>
            <p className="mt-3 text-paper/70">Davao del Norte State College · Institute of Computing · BSIT</p>
            <Link href="/browse" transitionTypes={["nav-forward"]} className={buttonClass("secondary", "md", "mt-8 group text-ink")}>
              Start browsing <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </div>
    </PageTransition>
  );
}
