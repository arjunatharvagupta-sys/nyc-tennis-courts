export const BOROUGHS = {
  Bronx: { name: "Bronx", slug: "bronx", color: "#e0722f", tagline: "Uptown grit, hilltop views" },
  Brooklyn: { name: "Brooklyn", slug: "brooklyn", color: "#4a7c59", tagline: "Brownstones and baseline rallies" },
  Manhattan: { name: "Manhattan", slug: "manhattan", color: "#1e4e8c", tagline: "River courts and skyline points" },
  Queens: { name: "Queens", slug: "queens", color: "#b98a2e", tagline: "Home of the US Open" },
  "Staten Island": { name: "Staten Island", slug: "staten-island", color: "#5b8fa8", tagline: "Greenest borough, quietest courts" },
} as const;

export type BoroughKey = keyof typeof BOROUGHS;
