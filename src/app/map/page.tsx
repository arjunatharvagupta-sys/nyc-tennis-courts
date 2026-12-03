import { Suspense } from "react";
import type { Metadata } from "next";
import "server-only";
import fs from "fs";
import path from "path";
import { Court } from "@/lib/types";
import { MapExperience } from "@/components/map-experience";

export const metadata: Metadata = {
  title: "Court Map — every tennis court in NYC, one map",
  description:
    "Interactive map of all 84 tennis venues in New York City. Click any court for surfaces, season access, amenities, subway stops, and directions.",
};

// Prerendered at build time from data/courts.json (committed), so the site
// works as a fully static export.
export default function MapPage() {
  const courts: Court[] = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "data", "courts.json"), "utf8")
  );
  return (
    <Suspense fallback={null}>
      <MapExperience courts={courts} />
    </Suspense>
  );
}
