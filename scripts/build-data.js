#!/usr/bin/env node
/**
 * Builds the final merged dataset: normalizes slugs (disambiguating multiple
 * row groups within one park, e.g. Central Park's two row groups) and writes
 * data/courts.json used by the app.
 */
const fs = require("fs");
const path = require("path");

const DATA = path.join(__dirname, "..", "data");
const CLUB_SUFFIX = {
  "M010": "93rd St",       // Central Park
  "M071": "",              // Riverside Park rows differ by street
  "Q024": "",              // Kissena rows identical: distinguish by court count
  "X092": "",              // Van Cortlandt rows differ by entrance
};

function baseSlug(name, propId) {
  return `${name}-${propId}`
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function main() {
  // Central Park's hard and fast-dry row groups are one facility — merge them
  // into a single venue with a surface breakdown instead of two map pins.
  const rawParks = JSON.parse(fs.readFileSync(path.join(DATA, "tennis-parks.json"), "utf8"));
  const cpRows = rawParks.filter((p) => p.propId === "M010");
  const parks =
    cpRows.length > 1
      ? [
          ...rawParks.filter((p) => p.propId !== "M010"),
          {
            ...cpRows[0],
            courts: cpRows.reduce((s, r) => s + r.courts, 0),
            surface: "mixed",
            surfaceBreakdown: cpRows.map((r) => ({ surface: r.surface, count: r.courts })),
          },
        ]
      : rawParks;
  const clubs = JSON.parse(fs.readFileSync(path.join(DATA, "clubs.json"), "utf8"));

  // Group park rows by base slug to disambiguate duplicates
  const groups = new Map();
  for (const p of parks) {
    const base = baseSlug(p.name, p.propId);
    if (!groups.has(base)) groups.set(base, []);
    groups.get(base).push(p);
  }

  const parkSlugs = [];
  for (const [base, rows] of groups) {
    if (rows.length === 1) {
      parkSlugs.push([rows[0], base]);
      continue;
    }
    // Multiple rows: disambiguate by location hint or court count
    const seenCounts = new Map();
    for (const r of rows) {
      let suffix = "";
      const loc = (r.location || "").toLowerCase();
      const m = loc.match(/(\d+)(?:st|nd|rd|th)?\s*(?:st|street|ave|avenue|blvd|boulevard|dr\b|drive)/);
      if (m) {
        suffix = m[1];
      } else if (/stadium/.test(loc)) {
        suffix = "stadium";
      } else {
        const count = r.courts || 0;
        seenCounts.set(count, (seenCounts.get(count) || 0) + 1);
        suffix = String(count);
      }
      let slug = `${base}-${suffix}`;
      let n = 2;
      while (parkSlugs.some(([, s]) => s === slug)) slug = `${base}-${suffix}-${n++}`;
      parkSlugs.push([r, slug]);
    }
  }

  const courts = parkSlugs.map(([v, slug]) => ({ ...v, slug, id: slug }));
  for (const c of clubs) courts.push({ ...c, slug: baseSlug(c.name, "club") });

  // Merge manual clubs that duplicate a DPR venue into the park row
  // (same site, operator-run indoors in winter): keep one pin.
  const MERGE_CLUB_INTO_PARK = {
    "club-sutton-east": "sutton-tennis-at-queensboro-oval-m070",
  };
  for (const [clubId, parkSlug] of Object.entries(MERGE_CLUB_INTO_PARK)) {
    const ci = courts.findIndex((c) => c.id === clubId);
    const pi = courts.findIndex((c) => c.slug === parkSlug);
    if (ci === -1 || pi === -1) continue;
    const club = courts[ci];
    const park = courts[pi];
    park.displayName = "Sutton East Tennis at Queensboro Oval";
    park.website = club.website;
    park.access = club.access;
    park.notes = [park.notes, club.notes].filter(Boolean).join(" ");
    park.isFlagship = park.isFlagship || club.isFlagship;
    courts.splice(ci, 1);
  }

  // Join verified enrichments (surface breakdowns, season access, features)
  const enrPath = path.join(DATA, "enrichments.json");
  if (fs.existsSync(enrPath)) {
    const enrichments = JSON.parse(fs.readFileSync(enrPath, "utf8"));
    let joined = 0;
    for (const c of courts) {
      const e = enrichments[c.slug];
      if (!e) continue;
      if (e.name) c.displayName = e.name;
      if (e.surfaceBreakdown) c.surfaceBreakdown = e.surfaceBreakdown;
      if (e.surfaceBreakdownNote) c.surfaceBreakdownNote = e.surfaceBreakdownNote;
      if (e.breakdownSumsExceedTotal) c.breakdownSumsExceedTotal = true;
      if (e.season) c.season = e.season;
      if (e.features) c.features = e.features;
      if (e.hours) c.hours = e.hours;
      if (e.phone) c.phone = e.phone;
      if (e.youthCourts) c.youthCourts = e.youthCourts;
      if (e.sourceUrl) c.detailSourceUrl = e.sourceUrl;
      if (e.isFlagship) c.isFlagship = true;
      joined++;
    }
    console.log(`Joined enrichments for ${joined} venues`);
  }

  const slugs = new Set(courts.map((c) => c.slug));
  if (slugs.size !== courts.length) {
    console.error("slug collision after disambiguation");
    process.exit(1);
  }

  fs.writeFileSync(path.join(DATA, "courts.json"), JSON.stringify(courts, null, 2));
  console.log(`Wrote data/courts.json: ${courts.length} venues, ${courts.reduce((s, c) => s + (c.courts || 0), 0)} courts`);
}

main();
