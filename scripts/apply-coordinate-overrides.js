#!/usr/bin/env node
/**
 * Applies hand-verified coordinates for park venues the geocoder missed
 * (their DPR "Location" strings are too vague for Nominatim, e.g.
 * "93d St. near West Drive"). Matched by Prop_ID + name prefix.
 */
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "..", "data", "tennis-parks.json");

// Hand-checked coordinates for the tennis-facility area of each park.
const OVERRIDES = [
  { propId: "X039", name: "Pelham Bay Park", lat: 40.8530, lon: -73.8200 },
  { propId: "X045", name: "St. Mary's Park", lat: 40.8131, lon: -73.9218 },
  { propId: "X092", name: "Van Cortlandt Park", locationIncludes: "Stadium", lat: 40.8892, lon: -73.8987 },
  { propId: "X092", name: "Van Cortlandt Park", locationIncludes: "Woodlawn", lat: 40.8838, lon: -73.8801 },
  { propId: "B007", name: "Bensonhurst Park", lat: 40.6009, lon: -73.9946 },
  { propId: "B157", name: "Kelly Playground", lat: 40.6085, lon: -73.9577 },
  // Central Park (single merged venue: 4 hard + 26 fast-dry) — centroid of
  // OSM way 26615871 "Central Park Tennis Center" (94th–96th St, west of
  // the East Drive / east of West Drive — NOT near the Hudson).
  { propId: "M010", name: "Central Park", lat: 40.78987, lon: -73.96206 },
  // Riverside 96th: centroid of the red-clay court cluster (OSM ways
  // 1020163599 + 1098170190–99), on the Hudson side of Henry Hudson Pkwy.
  { propId: "M071", name: "Riverside Park", locationIncludes: "96th", lat: 40.7967, lon: -73.9770 },
  // Riverside 119th: centroid of the 10 hard courts (OSM ways 740083756–65);
  // the old pin at -73.9747 sat in the Hudson River.
  { propId: "M071", name: "Riverside Park", locationIncludes: "119th", lat: 40.8118, lon: -73.9653 },
  { propId: "Q086", name: "Flushing Fields Memorial", lat: 40.7690, lon: -73.8315 },
  { propId: "Q024", name: "Kissena Park", lat: 40.7432, lon: -73.8043 },
  { propId: "Q024", name: "Kissena Park", lat: 40.7432, lon: -73.8043 },
  { propId: "Q021", name: "Cunningham Tennis Center", lat: 40.7355, lon: -73.7905 },
  { propId: "X344", name: "Stadium Tennis Center at Mill Pond Park", lat: 40.8218, lon: -73.9248 },
  { propId: "Q014", name: "Astoria Heights Playground", lat: 40.7685, lon: -73.9140 },
  { propId: "M369", name: "Pier 42", lat: 40.7160, lon: -73.9797 },
];

function main() {
  const courts = JSON.parse(fs.readFileSync(FILE, "utf8"));
  const pending = [...OVERRIDES];
  let applied = 0;

  for (const c of courts) {
    // Overrides always win for these hand-verified venues — the DPR location
    // strings are too vague for reliable geocoding (e.g. park-gate centroids).
    const idx = pending.findIndex(
      (o) =>
        o.propId === c.propId &&
        c.name.toLowerCase().startsWith(o.name.toLowerCase().slice(0, 12)) &&
        (!o.locationIncludes || (c.location || "").toLowerCase().includes(o.locationIncludes.toLowerCase()))
    );
    if (idx === -1) continue;
    const o = pending.splice(idx, 1)[0];
    c.lat = o.lat;
    c.lon = o.lon;
    c.geoSource = "manual";
    applied++;
  }

  fs.writeFileSync(FILE, JSON.stringify(courts, null, 2));
  console.log(`Applied ${applied} manual coordinate overrides`);
  if (pending.length) {
    console.warn("Unused overrides:", pending.map((o) => `${o.propId}/${o.name}`).join(", "));
  }
  const missing = courts.filter((c) => c.lat == null || c.lon == null);
  if (missing.length) {
    console.warn(`Still missing coordinates: ${missing.map((c) => c.name).join(", ")}`);
  } else {
    console.log("All courts have coordinates");
  }
}

main();
