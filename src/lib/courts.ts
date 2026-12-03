import "server-only";
import fs from "fs";
import path from "path";
import type { Court } from "@/lib/types";

export { seasonDates, seasonStatus } from "@/lib/season";

let cache: Court[] | null = null;

export function getAllCourts(): Court[] {
  if (cache) return cache;
  const p = path.join(process.cwd(), "data", "courts.json");
  cache = JSON.parse(fs.readFileSync(p, "utf8")) as Court[];
  return cache;
}

export function getStats() {
  const courts = getAllCourts();
  return {
    venues: courts.length,
    courtCount: courts.reduce((s, c) => s + c.courts, 0),
    boroughs: 5,
    indoor: courts.filter((c) => c.indoorOutdoor === "indoor").length,
    accessible: courts.filter((c) => c.accessible).length,
    publicVenues: courts.filter((c) => c.source === "nyc-parks").length,
    privateVenues: courts.filter((c) => c.source !== "nyc-parks").length,
  };
}

export function boroughStats() {
  const courts = getAllCourts();
  const map: Record<string, { venues: number; courts: number; indoor: number }> = {};
  for (const c of courts) {
    const b = (map[c.borough] ??= { venues: 0, courts: 0, indoor: 0 });
    b.venues += 1;
    b.courts += c.courts;
    if (c.indoorOutdoor === "indoor") b.indoor += 1;
  }
  return map;
}
