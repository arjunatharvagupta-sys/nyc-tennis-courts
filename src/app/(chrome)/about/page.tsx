import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getStats } from "@/lib/courts";

export const metadata: Metadata = {
  title: "About — methodology & data sources",
  description:
    "How this NYC tennis court directory is built: NYC Parks DPR tennis feed, MTA subway data, curated private clubs, and the update pipeline.",
};

export default function AboutPage() {
  const stats = getStats();
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <h1 className="font-display text-4xl tracking-tight">About this site</h1>
        <p className="mt-3 text-lg text-ink-soft">
          This is an independent, open-data directory of every tennis court we could verify in New York
          City — {stats.courtCount} courts across {stats.venues} venues. It is not affiliated with NYC Parks.
        </p>
      </header>

      <section className="rounded-2xl border border-line bg-raised p-6">
        <h2 className="font-display text-xl">Where the data comes from</h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed">
          <li>
            <strong>Public parks courts ({stats.publicVenues} venues):</strong> the official NYC Parks{" "}
            <a
              className="text-court hover:underline"
              href="https://data.cityofnewyork.us/Recreation/Directory-of-Tennis-Courts/dies-sqgi"
              target="_blank"
              rel="noreferrer"
            >
              Directory of Tennis Courts
            </a>{" "}
            feed, cleaned and normalized (HTML stripped, boroughs derived, one feed longitude bug fixed).
            <ExternalLink size={11} className="ml-1 inline text-ink-soft" />
          </li>
          <li>
            <strong>Private clubs ({stats.privateVenues} venues):</strong> hand-curated from each club&apos;s
            official website (USTA NTC, Sutton East, Manhattan Plaza, Roosevelt Island, New York TC, West
            Side TC, Vanderbilt, Yorkville).
          </li>
          <li>
            <strong>Nearest subway:</strong> computed from the{" "}
            <a className="text-court hover:underline" href="https://data.ny.gov/Transportation/MTA-Subway-Stations/39hk-dx4f" target="_blank" rel="noreferrer">
              MTA Subway Stations dataset
            </a>{" "}
            (straight-line distance to the two closest stations).
          </li>
          <li>
            <strong>Coordinates:</strong> from the Parks feed where present; otherwise geocoded via
            OpenStreetMap Nominatim or hand-placed from park maps.
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-line bg-raised p-6">
        <h2 className="font-display text-xl">Known limitations</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-ink-soft">
          <li>Court counts reflect venue totals; the split between outdoor and bubbled indoor courts can change seasonally.</li>
          <li>The Parks feed updates irregularly — hours and conditions may drift. Always call ahead for attended centers.</li>
          <li>Subway distance is straight-line, not walking distance.</li>
          <li>Private hotel/school courts are not included; the club list focuses on venues that sell court time to the public or have historic significance.</li>
        </ul>
      </section>

      <section className="rounded-2xl border border-line bg-raised p-6">
        <h2 className="font-display text-xl">Refresh the data</h2>
        <p className="mt-3 text-sm text-ink-soft">
          The dataset is committed to the repo. To re-pull the latest Parks feed and recompute subway
          distances:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-chalk p-4 text-sm"><code>npm run refresh</code></pre>
        <p className="mt-3 text-sm text-ink-soft">
          Data-integrity checks (coordinates, slugs, counts) run automatically and fail the build on bad data.
        </p>
      </section>      <p className="text-center text-sm text-ink-soft">
        Questions or a correction? {" "}
        <Link href="/map" className="text-court hover:underline">Find your court on the map</Link>, click its
        pin, and check the info panel — or open an issue in the repo.
      </p>
    </div>
  );
}
