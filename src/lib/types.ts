export type Surface = "hard" | "har-tru" | "hartro" | "clay" | null;

export interface SubwayStop {
  name: string;
  routes: string[];
  borough: string;
  distanceM: number;
}

export interface SurfaceCount {
  surface: string;
  count: number;
  detail?: string;
}

export interface SeasonPeriod {
  label?: string;
  indoor?: number;
  outdoor?: number;
  surface?: string;
  note?: string;
}

export interface SeasonInfo {
  summary: string;
  periods?: SeasonPeriod[];
  permitRequired: boolean | "seasonal";
  membershipRequired?: string;
  operator?: string;
}

export interface Court {
  id: string;
  slug: string;
  name: string;
  displayName?: string;
  borough: string;
  location: string;
  phone: string | null;
  courts: number;
  courtsNote?: string;
  indoorOutdoor: "indoor" | "outdoor";
  surface: Surface;
  surfaceBreakdown?: SurfaceCount[];
  surfaceBreakdownNote?: string;
  breakdownSumsExceedTotal?: boolean;
  season?: SeasonInfo;
  features?: string[];
  hours?: string;
  youthCourts?: number;
  accessible: boolean;
  notes: string | null;
  lat: number | null;
  lon: number | null;
  nearestSubway: SubwayStop[];
  website?: string;
  access?: string;
  detailSourceUrl?: string;
  isFlagship?: boolean;
  source: "nyc-parks" | "manual";
  propId?: string;
  geoSource?: string;
}

export interface Court {
  id: string;
  slug: string;
  name: string;
  borough: string;
  location: string;
  phone: string | null;
  courts: number;
  courtsNote?: string;
  indoorOutdoor: "indoor" | "outdoor";
  surface: Surface;
  accessible: boolean;
  notes: string | null;
  lat: number | null;
  lon: number | null;
  nearestSubway: SubwayStop[];
  website?: string;
  access?: string;
  source: "nyc-parks" | "manual";
  propId?: string;
  geoSource?: string;
}
