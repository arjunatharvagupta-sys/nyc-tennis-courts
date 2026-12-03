import type { Court } from "@/lib/types";

/** Season: first Saturday in April → Sunday before Thanksgiving. */
export function seasonDates(year: number) {
  const apr1 = new Date(Date.UTC(year, 3, 1));
  const open = new Date(apr1);
  open.setUTCDate(1 + ((6 - apr1.getUTCDay() + 7) % 7));
  const nov1 = new Date(Date.UTC(year, 10, 1));
  // Thanksgiving: 4th Thursday of November
  const thanksgiving = new Date(nov1);
  thanksgiving.setUTCDate(1 + ((4 - nov1.getUTCDay() + 7) % 7) + 21);
  // Walk back from Thanksgiving to the Sunday before it
  const close = new Date(thanksgiving);
  while (close.getUTCDay() !== 0) close.setUTCDate(close.getUTCDate() - 1);
  return { open, close, thanksgiving };
}

export function seasonStatus(court?: Pick<Court, "indoorOutdoor"> | null) {
  const now = new Date();
  const year = now.getUTCFullYear();
  const { open, close } = seasonDates(year);
  const inSeason = now >= open && now <= close;
  const isOutdoor = court ? court.indoorOutdoor === "outdoor" : true;
  return {
    inSeason,
    label: isOutdoor ? (inSeason ? "open" : "closed") : "year-round",
  };
}

const SURFACE_BADGE: Record<string, string> = {
  hard: "chip chip-hard",
  clay: "chip chip-clay",
  "har-tru": "chip chip-clay",
  grass: "chip chip-grass",
  mixed: "chip chip-grass",
  "fast-dry": "chip chip-clay",
};

export const BADGE = (s: string | null) => SURFACE_BADGE[s ?? ""] ?? "chip chip-neutral";

export function titleCase(s: string): string {
  return s
    .split(/[\s-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const SURFACE_LABEL: Record<string, string> = {
  hard: "Hard",
  "har-tru": "Har-Tru",
  hartro: "Har-Tru",
  // Fast-dry courts (e.g. Central Park) are Har-Tru-style clay, not hard
  "fast-dry": "Har-Tru",
  clay: "Clay",
};

/** Plain surface type name — only hard, har-tru, or clay. */
export function surfaceLabel(s: string | null | undefined): string {
  const known = SURFACE_LABEL[s ?? ""];
  if (known) return known;
  return s ? titleCase(s) : "Hard";
}
