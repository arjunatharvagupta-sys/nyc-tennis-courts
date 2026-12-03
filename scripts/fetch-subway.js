#!/usr/bin/env node
/**
 * Fetches all MTA subway stations from data.ny.gov (dataset 39hk-dx4f) and
 * writes a minimal station list used to compute the nearest subway per court.
 *
 * Output: data/subway-stations.json
 */
const fs = require("fs");
const path = require("path");

const URL = "https://data.ny.gov/resource/39hk-dx4f.json?$limit=5000";
const OUT = path.join(__dirname, "..", "data", "subway-stations.json");

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    require("https")
      .get(url, { headers: { "User-Agent": "nyc-tennis-directory/1.0 (data pipeline)" } }, (res) => {
        let body = "";
        res.on("data", (d) => (body += d));
        res.on("end", () => {
          try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
        });
      })
      .on("error", reject);
  });
}

function main() {
  console.log("Fetching MTA subway stations…");
  fetchJson(URL).then((rows) => {
    const stations = rows
      .filter((r) => r.gtfs_latitude && r.gtfs_longitude)
      .map((r) => ({
        id: r.gtfs_stop_id,
        name: r.stop_name,
        borough: r.borough,
        routes: (r.daytime_routes || "").split(/\s+/).filter(Boolean),
        lat: parseFloat(r.gtfs_latitude),
        lon: parseFloat(r.gtfs_longitude),
        ada: r.ada === "1",
      }));
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(stations, null, 2));
    console.log(`Wrote ${stations.length} stations to data/subway-stations.json`);
  }).catch((e) => { console.error(e); process.exit(1); });
}

main();
