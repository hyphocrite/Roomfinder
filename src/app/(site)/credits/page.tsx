import type { Metadata } from "next";
import { PageTransition } from "@/components/layout/page-transition";
import { PHOTO_CREDITS } from "@/lib/photo-credits";

export const metadata: Metadata = { title: "Photo credits" };

export default function CreditsPage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl px-6 pt-36">
        <p className="text-sm font-medium tracking-wide text-accent uppercase">Credits</p>
        <h1 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.5rem)] leading-[1.05]">Photo credits</h1>
        <p className="mt-6 text-lg leading-relaxed text-muted">
          The sample boarding houses use freely licensed photos from Wikimedia Commons. They are stand-ins, not pictures of the actual listings. Each photo is resized from the original.
        </p>
        <ul className="mt-12 divide-y divide-line border-y border-line text-sm">
          {PHOTO_CREDITS.map((c) => (
            <li key={c.file} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <a href={c.source} target="_blank" rel="noreferrer" className="font-medium text-ink underline-offset-4 hover:underline">
                {c.title}
              </a>
              <span className="shrink-0 text-muted">
                {c.author} ·{" "}
                {c.licenseUrl ? (
                  <a href={c.licenseUrl} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">{c.license}</a>
                ) : (
                  c.license
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </PageTransition>
  );
}
