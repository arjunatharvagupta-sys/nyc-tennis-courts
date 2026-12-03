import Link from "next/link";
import { BOROUGHS } from "@/lib/boroughs";
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <CourtMiniIcon />
          <span className="font-display text-xl tracking-tight">
            NYC <span className="text-court">Tennis</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <NavLink href="/map">Map</NavLink>
          <NavLink href="/permit-guide">Permit Guide</NavLink>
          <NavLink href="/about">About</NavLink>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-lg px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:bg-chalk hover:text-ink"
    >
      {children}
    </Link>
  );
}

function CourtMiniIcon() {
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" className="rounded-[4px]" aria-hidden>
      <rect width="28" height="20" rx="3" fill="var(--court)" />
      <rect x="1.5" y="1.5" width="25" height="17" rx="1.5" fill="none" stroke="#f5f1e8" strokeWidth="1.2" />
      <line x1="14" y1="1.5" x2="14" y2="18.5" stroke="#f5f1e8" strokeWidth="1.2" />
      <rect x="7" y="7" width="14" height="6" fill="none" stroke="#f5f1e8" strokeWidth="1" />
    </svg>
  );
}

export function Footer({ totalCourts, totalVenues }: { totalCourts: number; totalVenues: number }) {
  return (
    <footer className="mt-16 border-t border-line bg-chalk/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-lg">NYC Tennis</p>
          <p className="mt-2 text-sm text-ink-soft">
            {totalVenues} venues · {totalCourts} courts across the five boroughs. Built on open data from
            NYC Parks and the MTA.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Explore</p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-soft">
            {Object.entries(BOROUGHS).map(([k, b]) => (
              <li key={k}>
                <Link className="hover:text-ink" href={`/map?borough=${encodeURIComponent(b.name)}`}>
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Resources</p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-soft">
            <li><Link className="hover:text-ink" href="/permit-guide">Permit guide</Link></li>
            <li><Link className="hover:text-ink" href="/about">About & data sources</Link></li>
            <li>
              <a className="hover:text-ink" href="https://www.nycgovparks.org/permits/tennis-permits" target="_blank" rel="noreferrer">
                Official NYC Parks tennis page ↗
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-line px-4 py-4 text-center text-xs text-ink-soft">
        Data from NYC Parks &amp; MTA open data. Always confirm hours with the venue before you go.
      </p>
    </footer>
  );
}
