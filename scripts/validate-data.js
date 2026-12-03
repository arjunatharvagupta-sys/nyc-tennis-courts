#!/usr/bin/env node
/**
 * Data-integrity gate. Run before build; exits non-zero on any failure.
 */
const fs = require("fs");
const path = require("path");

const DATA = path.join(__dirname, "..", "data");
const errors = [];
const warnings = [];

function check(cond, msg) {
  if (!cond) errors.push(msg);
}

function slugify(name, propId) {
  return `${name}-${propId}`
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function checkVenue(v, idx, file) {
  const where = `${file}[${idx}] ${v.name}`;
  check(v.id && typeof v.id === "string", `${where}: missing id`);
  check(v.name && typeof v.name === "string", `${where}: missing name`);
  check(
    ["Bronx", "Brooklyn", "Manhattan", "Queens", "Staten Island"].includes(v.borough),
    `${where}: invalid borough "${v.borough}"`
  );
  check(v.location && v.location.length > 4, `${where}: missing/short location`);
  check(Number.isInteger(v.courts) && v.courts > 0 && v.courts < 100, `${where}: bad courts ${v.courts}`);
  check(
    ["indoor", "outdoor"].includes(v.indoorOutdoor),
    `${where}: bad indoorOutdoor "${v.indoorOutdoor}"`
  );
  check(v.lat != null && v.lon != null, `${where}: missing coordinates`);
  if (v.lat != null) {
    check(v.lat > 40.4 && v.lat < 41.0 && v.lon > -74.3 && v.lon < -73.6, `${where}: coordinates outside NYC bbox`);
  }
  if (v.notes) {
    check(!/[<>]|&[a-z]+;/.test(v.notes), `${where}: notes contain HTML entities/tags`);
  }
  if (v.surfaceBreakdown) {
    const sum = v.surfaceBreakdown.reduce((s, b) => s + (b.count || 0), 0);
    if (!v.breakdownSumsExceedTotal) {
      check(sum === v.courts, `${where}: surfaceBreakdown sums to ${sum} but courts=${v.courts}`);
    }
    v.surfaceBreakdown.forEach((b, i) =>
      check(b.surface && Number.isInteger(b.count) && b.count > 0, `${where}: bad surfaceBreakdown[${i}]`)
    );
  }
  if (v.season) {
    check(typeof v.season.summary === "string" && v.season.summary.length > 10, `${where}: season.summary missing`);
    check([true, false, "seasonal"].includes(v.season.permitRequired), `${where}: season.permitRequired invalid`);
    (v.season.periods || []).forEach((p, i) =>
      check(p.label || p.note, `${where}: season.periods[${i}] missing label`)
    );
  }
  if (v.features) {
    check(Array.isArray(v.features) && v.features.length > 0, `${where}: features must be a non-empty array`);
    v.features.forEach((f, i) => check(typeof f === "string" && f.length > 3, `${where}: features[${i}] too short`));
  }
  if (v.detailSourceUrl) {
    check(/^https?:\/\//.test(v.detailSourceUrl), `${where}: detailSourceUrl must be http(s)`);
  }
  if (v.nearestSubway) {
    v.nearestSubway.forEach((s, i) => {
      check(s.name && Array.isArray(s.routes), `${where}: bad nearestSubway[${i}]`);
      check(Number.isFinite(s.distanceM) && s.distanceM >= 0, `${where}: bad subway distance`);
    });
  }
}

function main() {
  const all = JSON.parse(fs.readFileSync(path.join(DATA, "courts.json"), "utf8"));
  const fileFor = (v) => (v.source === "nyc-parks" ? "tennis-parks.json" : "clubs.json");

  all.forEach((v, i) => checkVenue(v, i, fileFor(v)));

  const ids = new Set();
  const slugs = new Set();
  for (const v of all) {
    if (ids.has(v.id)) errors.push(`duplicate id: ${v.id}`);
    if (slugs.has(v.slug)) errors.push(`duplicate slug: ${v.slug}`);
    ids.add(v.id);
    slugs.add(v.slug);
  }

  const totalCourts = all.reduce((s, v) => s + (v.courts || 0), 0);
  const noCoords = all.filter((v) => v.lat == null).length;
  const noSubway = all.filter((v) => !v.nearestSubway || v.nearestSubway.length === 0).length;

  console.log(`Validated ${all.length} venues / ${totalCourts} courts`);
  console.log(`  missing coords: ${noCoords}, no subway data: ${noSubway}`);
  if (noCoords > 0) warnings.push(`${noCoords} venues missing coordinates`);
  if (noSubway > 2) warnings.push(`${noSubway} venues missing subway data`);

  for (const w of warnings) console.warn("  warning:", w);
  if (errors.length) {
    console.error(`\n${errors.length} data errors:`);
    for (const e of errors) console.error("  ✗", e);
    process.exit(1);
  }
  console.log("All data checks passed");
}

main();
