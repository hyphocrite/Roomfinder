import Link from "next/link";
import { LogoMark } from "./logo";

export function Footer() {
  return (
    <footer className="mt-32 border-t border-line bg-paper-2/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="font-display text-xl font-semibold">RoomFinder</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Every boarding house in New Visayas, Panabo City, in one place. Browse freely, then contact the owner directly.
          </p>
        </div>
        <div className="text-sm">
          <h4 className="mb-3 font-medium text-ink">Explore</h4>
          <ul className="space-y-2 text-muted">
            <li><Link className="hover:text-ink" href="/browse">Browse boarding houses</Link></li>
            <li><Link className="hover:text-ink" href="/browse?view=map">Map view</Link></li>
            <li><Link className="hover:text-ink" href="/about">About RoomFinder</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <h4 className="mb-3 font-medium text-ink">Owners</h4>
          <ul className="space-y-2 text-muted">
            <li><Link className="hover:text-ink" href="/signup">List your boarding house</Link></li>
            <li><Link className="hover:text-ink" href="/login">Owner &amp; admin sign in</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-6 py-5 text-xs text-muted sm:flex-row">
          <span>© 2026 RoomFinder · IT 415 Final Project, DNSC Institute of Computing</span>
          <span>Map data © OpenStreetMap contributors · <Link className="hover:text-ink" href="/credits">Photo credits</Link></span>
        </div>
      </div>
    </footer>
  );
}
