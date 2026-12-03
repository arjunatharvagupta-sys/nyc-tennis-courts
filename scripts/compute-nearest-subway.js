#!/usr/bin/env node
/**
 * Computes the nearest subway stations for every court in data/tennis-parks.json
 * and data/clubs.json (straight-line distance; approximate walking proxy).
 *
 * Output: adds `nearestSubway: [{ name, routes, borough, distanceM }]` (top 2)
 * to each court, then rewrites both files.
 */
const fs = require("fs");
const path = require("path");

const DATA = path.join(__dirname, "..", "data");

// Straight-line distance in meters
function distM(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function nearestFor(courts, stations) {
  for (const c of courts) {
    if (c.lat == null || c.lon == null) {
      c.nearestSubway = [];
      continue;
    }
    const ranked = stations
      .map((s) => ({ s, d: distM(c.lat, c.lon, s.lat, s.lon) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
      .map(({ s, d }) => ({
        name: s.name,
        routes: s.routes,
        borough: s.borough,
        distanceM: Math.round(d),
      }));
    // Dedupe by name (multiple platforms share a station name)
    const seen = new Set();
    c.nearestSubway = ranked.filter((r) => {
      const key = r.name;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
}

function main() {
  const stations = JSON.parse(fs.readFileSync(path.join(DATA, "subway-stations.json"), "utf8"));
  for (const file of ["tennis-parks.json", "clubs.json"]) {
    const p = path.join(DATA, file);
    if (!fs.existsSync(p)) continue;
    const courts = JSON.parse(fs.readFileSync(p, "utf8"));
    nearestFor(courts, stations);
    fs.writeFileSync(p, JSON.stringify(courts, null, 2));
    console.log(`${file}: nearest subway computed for ${courts.length} venues`);
  }
}

main();
