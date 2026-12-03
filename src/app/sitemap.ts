import type { MetadataRoute } from "next";
import { getAllCourts } from "@/lib/courts";

// Static: prerendered to sitemap.xml at build time for static export.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const courts = getAllCourts();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/map`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/permit-guide`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.4 },
  ];
}
