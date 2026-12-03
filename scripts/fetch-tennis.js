#!/usr/bin/env node
/**
 * Fetches the official NYC Parks "Directory of Tennis Courts" feed
 * (https://www.nycgovparks.org/bigapps/DPR_Tennis_001.json), cleans and
 * normalizes it, then geocodes rows missing coordinates.
 *
 * Output: data/tennis-parks.json
 *
 * The DPR feed has no per-court geometry, so any rows missing lat/lon are
 * geocoded with Nominatim (OpenStreetMap). Geocoding results are cached in
 * scripts/geocode-cache.json so repeated runs are fast and rate-limit friendly.
 */
const fs = require("fs");
const path = require("path");

const FEED_URL = "https://www.nycgovparks.org/bigapps/DPR_Tennis_001.json";
const OUT = path.join(__dirname, "..", "data", "tennis-parks.json");
const CACHE = path.join(__dirname, "geocode-cache.json");

const BOROUGH_BY_PREFIX = { X: "Bronx", B: "Brooklyn", M: "Manhattan", Q: "Queens", R: "Staten Island" };

function decodeEntities(s) {
  return String(s)
    .replace(/&ndash;/g, "\u2013")
    .replace(/&mdash;/g, "\u2014")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&rsquo;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function stripHtml(s) {
  return decodeEntities(String(s))
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, "$2 ($1)")
    .replace(/<[^>]+>/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith("https") ? require("https") : require("http");
    mod
      .get(url, { headers: { "User-Agent": "nyc-tennis-directory/1.0 (data pipeline)" } }, (res) => {
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(fetchJson(res.headers.location));
        }
        let body = "";
        res.on("data", (d) => (body += d));
        res.on("end", () => {
          try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
        });
      })
      .on("error", reject);
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function geocode(query) {
  const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, "utf8")) : {};
  if (cache[query]) return cache[query];
  const url =
    "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&polygon_geojson=0&q=" +
    encodeURIComponent(query);
  const results = await fetchJson(url);
  let out = null;
  if (Array.isArray(results) && results.length) {
    out = { lat: parseFloat(results[0].lat), lon: parseFloat(results[0].lon) };
  }
  cache[query] = out;
  fs.writeFileSync(CACHE, JSON.stringify(cache, null, 2));
  await sleep(1100); // Nominatim usage policy: max 1 req/sec
  return out;
}

async function main() {
  console.log("Fetching DPR tennis feed…");
  const rows = await fetchJson(FEED_URL);
  console.log(`Received ${rows.length} rows`);

  const cleaned = [];
  for (const r of rows) {
    const borough = BOROUGH_BY_PREFIX[(r.Prop_ID || "?")[0]];
    if (!borough) {
      console.warn(`  ! Unknown borough prefix for Prop_ID ${r.Prop_ID} (${r.Name}) — skipping`);
      continue;
    }
    const courts = parseInt(r.Courts, 10);
    const lat = r.lat ? parseFloat(r.lat) : null;
    let lon = r.lon ? parseFloat(r.lon) : null;
    // NYC longitudes are negative; the DPR feed has at least one positive (Commonpoint).
    if (lon != null && lon > 0) lon = -lon;

    const rawName = stripHtml(r.Name);
    // Short display names for unwieldy DPR names (full name kept in longName)
    const NAME_SHORTEN = [
      [/^Commonpoint Queens Tennis and Athletic Center.*/i, "Commonpoint Queens Tennis Center"],
    ];
    let name = rawName;
    let longName: string | null = null;
    for (const [re, short] of NAME_SHORTEN) {
      if (re.test(rawName)) {
        longName = rawName;
        name = short;
        break;
      }
    }

    cleaned.push({
      id: `${r.Prop_ID}-${rawName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`.replace(/-+$/, ""),
      propId: r.Prop_ID,
      name,
      ...(longName ? { longName } : {}),
      borough,
      location: stripHtml(r.Location || ""),
      phone: (r.Phone || "").trim() || null,
      courts: isNaN(courts) ? null : courts,
      indoorOutdoor: r.Indoor_Outdoor === "Indoor" ? "indoor" : "outdoor",
      surface: r.Tennis_Type ? r.Tennis_Type.toLowerCase().replace(/\s+/g, "-") : null,
      accessible: r.Accessible === "Y",
      notes: r.Info ? stripHtml(r.Info) : null,
      lat,
      lon,
      source: "nyc-parks",
    });
  }

  // Geocode anything missing coordinates
  const missing = cleaned.filter((c) => c.lat == null || c.lon == null);
  console.log(`${missing.length} rows need geocoding…`);
  for (const c of missing) {
    const boroughState = c.borough === "Staten Island" ? "Staten Island" : `${c.borough}, New York`;
    const q = `${c.location}, ${boroughState}`;
    console.log(`  geocoding: ${q}`);
    const hit = await geocode(q);
    if (hit) {
      c.lat = hit.lat;
      c.lon = hit.lon;
    } else {
      console.warn(`  ! no geocode hit for ${c.name} — left null, will need manual fix`);
    }
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(cleaned, null, 2));
  const stillMissing = cleaned.filter((c) => c.lat == null).length;
  console.log(`Wrote ${cleaned.length} courts to data/tennis-parks.json (${stillMissing} still missing coords)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
