# 🎾 NYC Tennis — Every Tennis Court in New York City

A comprehensive, data-driven directory of **663 tennis courts across 84 venues** in New York City — public parks courts, indoor tennis centers, and notable private clubs — with an interactive map, powerful filters, per-court detail pages, and a complete permit guide.

![Next.js](https://img.shields.io/badge/Next.js-15-black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue) ![MapLibre](https://img.shields.io/badge/Map-MapLibre%20GL-green)

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build && npm start
```

## Features

- **The map is the app** (`/map`) — a full-screen MapLibre map with CARTO's vector basemaps (Voyager in light mode, Dark Matter in dark). Custom canvas-drawn court-tile icons are color-coded by surface, with court-count labels at high zoom. Click any pin and the venue's full profile slides in as an overlay — no page navigation.
- **Info overlay** — headline court math ("15 Laykold · 14 Har-Tru"), Courts / When to play / Amenities sections, permit + membership chips, AI-line-calling badge, subway stops with route bullets, click-to-call, hours, directions, and source attribution.
- **Search & filters** — floating search bar plus collapsible filters (borough, surface, indoor/outdoor, accessibility, court count). State is URL-addressable (`/map?borough=Queens&court=...`).
- **Home** — hero with live stats, season-status banner (computed from real season dates), borough cards, marquee venues, permit CTA.
- **Permit Guide** — fees, computed season dates, permit offices in all five boroughs, rules.
- **About** — methodology, sources, limitations.
- SEO: per-page metadata, sitemap, robots.txt. Old `/courts` URLs 301 to `/map`.
- "Center Court" design: court-blue/clay palette, Fraunces + Inter, light/dark themes, SVG court diagrams, zero image assets.

## Data pipeline

| Source | What it provides |
|---|---|
| [NYC Parks DPR Tennis feed](https://data.cityofnewyork.us/Recreation/Directory-of-Tennis-Courts/dies-sqgi) | 78 park rows: courts, surface, indoor/outdoor, accessibility, notes, coordinates (one duplicate pair merges to 77 venues) |
| [MTA Subway Stations](https://data.ny.gov/Transportation/MTA-Subway-Stations/39hk-dx4f) | 496 stations for nearest-subway computation |
| Manual curation | 7 verified private clubs (USTA NTC, Manhattan Plaza, Roosevelt Island, New York TC, West Side TC, Vanderbilt, Yorkville) |
| `data/enrichments.json` | Deep per-venue detail for 13 marquee venues, verified from official sources |

```bash
npm run refresh   # re-fetch parks + subway data, apply overrides, rebuild, validate
```

Pipeline: `fetch-tennis` (clean HTML, fix data bugs, geocode via Nominatim + cache) → `fetch-subway` → `apply-coordinate-overrides` (16 hand-verified coordinates across 15 venues) → `compute-nearest-subway` → `build-data` (merge + disambiguate duplicate park rows + join enrichments) → `validate-data` (**integrity gate: fails the build on bad coordinates, duplicate slugs/IDs, invalid counts, leftover HTML, or enrichments whose surface counts don't sum to the venue total**).

### Venue enrichments

Marquee venues get structured, sourced detail that goes beyond the Parks feed:

- **Surface breakdowns** — e.g. SPORTIME Randall's Island: 15 Laykold hard + 14 Har-Tru (7 sub-irrigated Hydro-Q), validated to sum to the venue's court count
- **Season access model** — exactly how the public plays through the year: permit courts vs bubble rentals vs membership, per period, with court counts (e.g. McCarren: 7 bubbled courts for hourly rental day-after-Columbus-Day–Apr 27, 6 permit courts in summer)
- **Features & tech** — AI line calling, lighted courts, padel, cafes, hours
- **Attribution** — every enriched venue links the official source page its details were verified from

The detail pages present this as three scannable sections: **Courts** (the numbers), **When to play** (the season story), **Amenities & features**.

Output: `data/courts.json` (committed, so the app builds without network access).

## Notable data fixes baked into the pipeline

- One DPR row ships a positive longitude (Commonpoint Queens) — corrected
- Duplicate park rows (Central Park, Van Cortlandt, Kissena, Riverside) get disambiguated slugs like `central-park-m010-26`
- 15 venues whose DPR "Location" strings were too vague for geocoding use hand-verified coordinates

## Tech

Next.js 15 (App Router, SSG) · TypeScript strict · Tailwind CSS v4 · MapLibre GL JS (keyless, free tiles) · next-themes · lucide-react

Deployable to Vercel with no configuration. Set `NEXT_PUBLIC_SITE_URL` for canonical URLs/OG.
