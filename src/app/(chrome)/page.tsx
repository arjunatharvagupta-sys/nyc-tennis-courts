import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import { getAllCourts, getStats, seasonStatus } from "@/lib/courts";
import { surfaceLabel } from "@/lib/season";
import { BOROUGHS } from "@/lib/boroughs";

export const metadata: Metadata = {
  title: "NYC Tennis — Every tennis court in New York City",
  description:
    "All 663 tennis courts across 84 venues in the five boroughs — parks, indoor centers, and private clubs, on one beautiful map with surfaces, season access, and permit info.",
};

function HeroStats() {
  const s = getStats();
  const items = [
    { value: s.courtCount, label: "tennis courts" },
    { value: s.venues, label: "venues & parks" },
    { value: s.indoor, label: "indoor venues" },
    { value: s.boroughs, label: "boroughs" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {items.map((it) => (
        <div key={it.label} className="rounded-2xl border border-line bg-raised p-4 shadow-sm">
          <dt className="order-2 text-xs uppercase tracking-wider text-ink-soft">{it.label}</dt>
          <dd className="font-display text-4xl tabular-nums text-ink">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function HomePage() {
  const courts = getAllCourts();
  const stats = getStats();
  const season = seasonStatus(null);

  const featured = courts
    .filter((c) => c.courts >= 12)
    .sort((a, b) => b.courts - a.courts)
    .slice(0, 6);

  return (
    <div className="space-y-14">
      {/* Hero */}
      <section className="court-lines rounded-3xl border border-line bg-gradient-to-b from-chalk to-paper p-6 sm:p-10">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-raised px-3 py-1 text-xs font-medium text-ink-soft">
            <Sparkles size={14} className="text-clay" />
            {season.label === "open" ? "Outdoor season is on" : "Outdoor season is off — indoor play all year"}
          </p>
          <h1 className="mt-4 font-display text-4xl leading-[1.1] tracking-tight sm:text-6xl">
            Every tennis court in<br />
            <span className="text-court">New York City</span>, on one map.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-ink-soft">
            {stats.courtCount} courts at {stats.venues} parks, indoor centers, and clubs across all five
            boroughs. Click a court for its surfaces, season, amenities, subway stops, and directions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/map"
              className="inline-flex items-center gap-2 rounded-xl bg-court px-5 py-2.5 font-medium text-white shadow-sm transition-transform hover:-translate-y-0.5"
            >
              Open the map <ArrowRight size={16} />
            </Link>
            <Link
              href="/permit-guide"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-raised px-5 py-2.5 font-medium text-ink transition-colors hover:bg-chalk"
            >
              Permit guide
            </Link>
          </div>
        </div>
        <div className="mt-10">
          <HeroStats />
        </div>
      </section>

      {/* Borough cards */}
      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl tracking-tight">Five boroughs, one game</h2>
            <p className="mt-1 text-ink-soft">Court density varies wildly across the city — see how your borough stacks up.</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Object.values(BOROUGHS).map((b) => {
            const bs = courts.filter((c) => c.borough === b.name);
            const courtCount = bs.reduce((s, c) => s + c.courts, 0);
            return (
              <Link
                key={b.slug}
                href={`/map?borough=${encodeURIComponent(b.name)}`}
                className="group rounded-2xl border border-line bg-raised p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="inline-block h-3 w-3 rounded-full" style={{ background: b.color }} />
                <h3 className="mt-3 font-display text-xl">{b.name}</h3>
                <p className="mt-1 text-xs text-ink-soft">{b.tagline}</p>
                <p className="mt-4 font-display text-3xl tabular-nums">{courtCount}</p>
                <p className="text-xs text-ink-soft">courts · {bs.length} venues</p>
                <p className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-court opacity-0 transition-opacity group-hover:opacity-100">
                  View on map <ArrowRight size={14} />
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Marquee venues: simple table-like list */}
      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl tracking-tight">Marquee courts</h2>
            <p className="mt-1 text-ink-soft">The city's biggest tennis venues — find them on the map.</p>
          </div>
          <Link href="/map" className="hidden shrink-0 items-center gap-1 text-sm font-medium text-court sm:inline-flex">
            All venues <ArrowRight size={14} />
          </Link>
        </div>
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-raised">
          {featured.map((c) => (
            <li key={c.id}>
              <Link href={`/map?court=${encodeURIComponent(c.id)}`} className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-chalk">
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {c.displayName ?? c.name}
                    {c.isFlagship && <span className="ml-2 text-xs text-clay">★</span>}
                  </p>
                  <p className="truncate text-xs text-ink-soft">
                    {c.borough} · {c.location}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-medium">
                    {c.surfaceBreakdown
                      ? Array.from(new Set(c.surfaceBreakdown.map((sb) => surfaceLabel(sb.surface)))).join(" · ")
                      : c.surface
                        ? surfaceLabel(c.surface)
                        : "Hard"}
                  </p>
                  <p className="text-xs text-ink-soft">{c.courts} courts</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Permit CTA */}
      <section className="rounded-3xl border border-line bg-gradient-to-br from-chalk to-paper p-8 text-center">
        <MapPin className="mx-auto text-clay" size={28} />
        <h2 className="mt-3 font-display text-3xl">Playing outside? You need a permit.</h2>
        <p className="mx-auto mt-2 max-w-xl text-ink-soft">
          A NYC Parks tennis permit ($100 adult / $20 senior / $10 youth) is required for all outdoor
          courts from the first Saturday in April to the Sunday before Thanksgiving. Single-play is $15.
        </p>
        <Link
          href="/permit-guide"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-clay px-5 py-2.5 font-medium text-white transition-transform hover:-translate-y-0.5"
        >
          Read the permit guide <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}
