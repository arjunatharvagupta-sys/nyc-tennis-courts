import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { seasonDates, seasonStatus } from "@/lib/season";

export const metadata: Metadata = {
  title: "NYC Tennis Permit Guide — fees, season dates, where to buy",
  description:
    "Everything about NYC Parks tennis permits: 2026 fees ($100 adult, $20 senior, $10 youth, $15 single-play), season dates, permit offices in all five boroughs, and court reservation rules.",
};

const OFFICES = [
  {
    borough: "Bronx",
    address: "1 Bronx River Parkway, Bronx, NY 10462",
    phone: "(718) 430-1840",
  },
  {
    borough: "Brooklyn",
    address: "Litchfield Villa, 95 Prospect Park West, Brooklyn, NY 11215",
    phone: "(718) 965-8919",
  },
  {
    borough: "Manhattan",
    address: "The Arsenal, Room 1, 830 5th Avenue, New York, NY 10065",
    phone: "(212) 360-8131",
  },
  {
    borough: "Queens",
    address: "Passerelle Building, Flushing Meadows Corona Park, Queens",
    phone: "(718) 393-7276",
  },
  {
    borough: "Staten Island",
    address: "Stonehenge, 1150 Clove Road, Staten Island, NY 10301",
    phone: "(718) 390-8010",
  },
];

const FEES = [
  { who: "Adult (18–61)", season: "$100", note: "10% off with IDNYC" },
  { who: "Senior (62+)", season: "$20", note: "" },
  { who: "Youth (under 18)", season: "$10", note: "" },
  { who: "Single-play", season: "$15", note: "1 hr singles / 2 hr doubles" },
  { who: "Court reservation", season: "$15/hr", note: "Central Park & Prospect Park, online" },
];

export default function PermitGuidePage() {
  const year = new Date().getUTCFullYear();
  const { open, close } = seasonDates(year);
  const season = seasonStatus(null);
  const fmt = (d: Date) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="space-y-10">
      <header className="court-lines rounded-3xl border border-line bg-gradient-to-b from-chalk to-paper p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-clay">NYC Parks tennis</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">Permit Guide</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">
          A permit is required to play on outdoor NYC Parks courts from the first Saturday in April to the
          Sunday before Thanksgiving. The {year} season runs{" "}
          <strong className="text-ink">{fmt(open)}</strong> through{" "}
          <strong className="text-ink">{fmt(close)}</strong> —{" "}
          {season.label === "open" ? "the season is open right now." : "the season is currently closed."}
        </p>
      </header>

      <section>
        <h2 className="font-display text-2xl">Fees</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-chalk text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Permit type</th>
                <th className="px-4 py-3 font-medium">Fee</th>
                <th className="px-4 py-3 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-raised">
              {FEES.map((f) => (
                <tr key={f.who}>
                  <td className="px-4 py-3 font-medium">{f.who}</td>
                  <td className="px-4 py-3 tabular-nums">{f.season}</td>
                  <td className="px-4 py-3 text-ink-soft">{f.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink-soft">
          Fees are set by NYC Parks; verify current pricing on the official page before purchase.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl">Where to buy in person</h2>
        <p className="mt-1 text-sm text-ink-soft">Permit offices are open Monday–Friday, 9:00 a.m.–4:00 p.m. during the season. Bring proof of age and photo ID.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {OFFICES.map((o) => (
            <div key={o.borough} className="rounded-2xl border border-line bg-raised p-4">
              <p className="font-medium">{o.borough} Permit Office</p>
              <p className="mt-1 text-sm text-ink-soft">{o.address}</p>
              <a href={`tel:${o.phone.replace(/[^0-9+]/g, "")}`} className="text-sm font-medium text-court hover:underline">
                {o.phone}
              </a>
            </div>
          ))}
          <div className="rounded-2xl border border-line bg-raised p-4">
            <p className="font-medium">Paragon Sports</p>
            <p className="mt-1 text-sm text-ink-soft">867 Broadway (at 18th St), Manhattan</p>
            <p className="text-sm text-ink-soft">(212) 255-8889 · daily 11 a.m.–7 p.m.</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-raised p-6">
          <h3 className="font-display text-xl">Court rules of the road</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-soft">
            <li>Permit holders have priority; otherwise first-come, first-served.</li>
            <li>1 hour for singles, 2 hours for doubles when others are waiting.</li>
            <li>Tennis has priority over pickleball and other uses on tennis courts.</li>
            <li>Most courts: 8 a.m. to dusk. Central Park opens 7 a.m.</li>
            <li>Smooth-sole shoes only; max 6 balls per court.</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-line bg-raised p-6">
          <h3 className="font-display text-xl">Reservations</h3>
          <p className="mt-3 text-sm text-ink-soft">
            At unattended courts, play is first-come, first-served — arrive with your permit and check in
            on the day. At Central Park and Prospect Park, you can reserve courts online up to 7 days
            ahead ($15/hour). A few indoor centers (Cunningham, Prospect Park TC, Randall&apos;s Island,
            Cary Leeds) take bookings directly through their operators.
          </p>
          <a
            href="https://www.nycgovparks.org/permits/tennis-permits"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 font-medium text-court hover:underline"
          >
            Official permit page <ExternalLink size={13} />
          </a>
        </div>
      </section>

      <section className="rounded-2xl border border-court/30 bg-court/5 p-6 text-center">
        <h2 className="font-display text-2xl">Ready to play?</h2>
        <p className="mx-auto mt-2 max-w-lg text-ink-soft">
          Browse all {`86`} venues, filter by surface or borough, and pick your court.
        </p>
        <Link
          href="/map"
          className="mt-4 inline-block rounded-xl bg-court px-5 py-2.5 font-medium text-white transition-transform hover:-translate-y-0.5"
        >
          Open the court map
        </Link>
      </section>
    </div>
  );
}
