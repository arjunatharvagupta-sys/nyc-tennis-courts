"use client";

import maplibregl, { Map as MLMap, type SymbolLayerSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import type { Court } from "@/lib/types";

// Pin color follows the site's --court token (light) / dark-mode variant.
const RACKET_COLOR_LIGHT = "#1e4e8c";
const RACKET_COLOR_DARK = "#6ea3e0";

// Full, coherent basemap styles — swapped natively so light/dark can never mix.
const LIGHT_STYLE_URL = "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json";
const DARK_STYLE_URL = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const SPRITE_SIZE = 56;

/** Extra room (as a fraction of the courts' bounding box) the user may pan/zoom out into. */
const BOUNDS_PAD_FRACTION = 0.12;

/** Bounding box of all courts, padded slightly so you can pan just past the edge. */
function paddedBounds(courts: Court[]): [[number, number], [number, number]] {
  const pts = courts.filter((c) => c.lat != null && c.lon != null);
  if (!pts.length) return [[-74.3, 40.45], [-73.6, 41.0]];
  let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
  for (const c of pts) {
    minLon = Math.min(minLon, c.lon as number);
    maxLon = Math.max(maxLon, c.lon as number);
    minLat = Math.min(minLat, c.lat as number);
    maxLat = Math.max(maxLat, c.lat as number);
  }
  const padLon = (maxLon - minLon) * BOUNDS_PAD_FRACTION;
  const padLat = (maxLat - minLat) * BOUNDS_PAD_FRACTION;
  // maplibre's maxBounds treats the pair as [west, south], [east, north].
  return [
    [minLon - padLon, minLat - padLat],
    [maxLon + padLon, maxLat + padLat],
  ];
}

const RACKET_ICON = "tennis-racket";

/**
 * Rasterize the downloaded SVG asset (public/tennis-racket.svg, Material
 * Symbols "sports_tennis") into an RGBA sprite MapLibre can use as an icon.
 * The path is filled with the given color and a cream outline added for
 * contrast against the basemap.
 */
async function loadRacketSprite(color: string, strokeColor: string): Promise<{ w: number; h: number; data: Uint8Array }> {
  const res = await fetch("/tennis-racket.svg");
  if (!res.ok) throw new Error(`tennis-racket.svg fetch failed: ${res.status}`);
  const svg = await res.text();
  const colored = svg.replace(
    /(<path[^>]*?)(\s*\/>)/,
    `$1 fill="${color}" stroke="${strokeColor}" stroke-width="38" stroke-linejoin="round"$2`
  );
  const blob = new Blob([colored], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image(SPRITE_SIZE, SPRITE_SIZE);
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("racket SVG decode failed"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = SPRITE_SIZE;
    canvas.height = SPRITE_SIZE;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
    const data = ctx.getImageData(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    return { w: SPRITE_SIZE, h: SPRITE_SIZE, data: new Uint8Array(data.data) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

interface CourtFeatureProps {
  id: string;
  name: string;
  courts: number;
  surface: string;
  selected: boolean;
}

function toGeoJSON(courts: Court[], selectedId: string | null): { fc: GeoJSON.FeatureCollection<GeoJSON.Point>; idMap: Map<string, number> } {
  const idMap = new Map<string, number>();
  const features: GeoJSON.Feature<GeoJSON.Point, CourtFeatureProps>[] = [];
  courts
    .filter((c) => c.lat != null && c.lon != null)
    .forEach((c, i) => {
      idMap.set(c.id, i);
      features.push({
        type: "Feature",
        id: i,
        geometry: { type: "Point", coordinates: [c.lon as number, c.lat as number] },
        properties: {
          id: c.id,
          name: c.displayName ?? c.name,
          courts: c.courts,
          surface: c.surface ?? "hard",
          selected: c.id === selectedId,
        },
      });
    });
  return { fc: { type: "FeatureCollection", features }, idMap };
}

export function TennisMap({
  courts,
  selectedId,
  onSelect,
  dark,
}: {
  courts: Court[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  dark: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const idMapRef = useRef<Map<string, number>>(new Map());
  const selectedIdRef = useRef<string | null>(selectedId);
  const courtsRef = useRef(courts);
  const selectRef = useRef(onSelect);
  const darkRef = useRef(dark);
  const themeRef = useRef(dark);
  courtsRef.current = courts;
  selectRef.current = onSelect;
  darkRef.current = dark;
  selectedIdRef.current = selectedId;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    // Limit how far out the user can zoom: just a bit wider than the courts.
    const padded = paddedBounds(courtsRef.current);
    const map = new MLMap({
      container: containerRef.current,
      style: darkRef.current ? DARK_STYLE_URL : LIGHT_STYLE_URL,
      center: [-73.96, 40.71],
      zoom: 10,
      maxBounds: padded,
      minZoom: 9,
    });
    mapRef.current = map;
    // Handy for debugging / automated testing
    (window as unknown as { __map?: MLMap }).__map = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    map.addControl(new maplibregl.GeolocateControl({ trackUserLocation: false }), "bottom-right");

    /** Add (or re-add after a style swap) the courts source, sprites, and layers. */
    async function addCourtLayers() {
      const { fc, idMap } = toGeoJSON(courtsRef.current, selectedIdRef.current);
      idMapRef.current = idMap;
      // Defensive teardown (layers must go before their source)
      for (const id of ["courts-count", "courts-layer", "courts-count-selected", "courts-selected"]) {
        if (map.getLayer(id)) map.removeLayer(id);
      }
      if (map.getSource("courts")) map.removeSource("courts");
      map.addSource("courts", { type: "geojson", data: fc });

      // One racket sprite, same for every venue; color follows the theme.
      const color = darkRef.current ? RACKET_COLOR_DARK : RACKET_COLOR_LIGHT;
      const sprite = await loadRacketSprite(color, "#f6f2ea");
      if (!map.hasImage(RACKET_ICON)) {
        map.addImage(RACKET_ICON, { width: sprite.w, height: sprite.h, data: sprite.data }, { pixelRatio: 2 });
      }

      const iconLayout = (selected: boolean): SymbolLayerSpecification["layout"] => ({
        "icon-image": selected ? ["concat", RACKET_ICON, "-sel"] : RACKET_ICON,
        "icon-size": ["interpolate", ["linear"], ["zoom"], 10, 0.85, 13, 1.1],
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
      });

      const countLabelLayout = (allowOverlap: boolean): SymbolLayerSpecification["layout"] => ({
        "text-field": ["concat", ["get", "courts"], " ct"],
        "text-font": ["Noto Sans Regular"],
        "text-size": 10.5,
        "text-offset": [0, 1.5],
        "text-anchor": "top" as const,
        "text-allow-overlap": allowOverlap,
      });
      const countLabelPaint = {
        "text-color": darkRef.current ? "#d9d2c6" : "#33414f",
        "text-halo-color": darkRef.current ? "#0b1119" : "#f7f3ec",
        "text-halo-width": 1.6,
      };

      // Base layers: everything except the selected venue.
      map.addLayer({
        id: "courts-layer",
        type: "symbol",
        source: "courts",
        filter: ["!=", ["get", "selected"], true],
        layout: iconLayout(false),
      });
      map.addLayer({
        id: "courts-count",
        type: "symbol",
        source: "courts",
        minzoom: 11.8,
        filter: ["!=", ["get", "selected"], true],
        layout: countLabelLayout(false),
        paint: countLabelPaint,
      });

      // Selected venue draws in its own top layers so a stacked marker at the
      // same coordinates can never bury it (e.g. the two Central Park venues).
      map.addLayer({
        id: "courts-selected",
        type: "symbol",
        source: "courts",
        filter: ["==", ["get", "selected"], true],
        layout: iconLayout(true),
      });
      map.addLayer({
        id: "courts-count-selected",
        type: "symbol",
        source: "courts",
        minzoom: 11.8,
        filter: ["==", ["get", "selected"], true],
        layout: countLabelLayout(true),
        paint: countLabelPaint,
      });
    }

    // Selected racket gets a highlight ring; drawn as its own sprite variant.
    async function addSelectedSprite() {
      const color = darkRef.current ? RACKET_COLOR_DARK : RACKET_COLOR_LIGHT;
      const sel = await loadRacketSprite(color, "#f6f2ea");
      // Brighten + thicken: draw the same racket, but with a stronger halo.
      const canvas = document.createElement("canvas");
      canvas.width = sel.w;
      canvas.height = sel.h;
      const ctx = canvas.getContext("2d")!;
      const imgData = new ImageData(new Uint8ClampedArray(sel.data), sel.w, sel.h);
      ctx.putImageData(imgData, 0, 0);
      const out = ctx.getImageData(0, 0, sel.w, sel.h);
      if (!map.hasImage(`${RACKET_ICON}-sel`)) {
        map.addImage(`${RACKET_ICON}-sel`, { width: sel.w, height: sel.h, data: new Uint8Array(out.data) }, { pixelRatio: 2 });
      }
    }

    // 'load' covers the initial style; 'style.load' fires again after every setStyle swap.
    map.on("load", () => { void addCourtLayers(); void addSelectedSprite(); });
    map.on("style.load", () => { void addCourtLayers(); void addSelectedSprite(); });

    function handleCourtClick(e: maplibregl.MapMouseEvent & { features?: maplibregl.MapGeoJSONFeature[] }) {
      const props = e.features?.[0]?.properties as CourtFeatureProps | undefined;
      if (props) selectRef.current(props.id);
    }
    for (const layerId of ["courts-layer", "courts-selected"]) {
      map.on("click", layerId, handleCourtClick);
      map.on("mouseenter", layerId, () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", layerId, () => (map.getCanvas().style.cursor = ""));
    }

    const ro = new ResizeObserver(() => map.resize());
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Data + selection updates (single source of truth rewrite)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const src = map.getSource("courts") as maplibregl.GeoJSONSource | undefined;
    if (src) {
      const { fc, idMap } = toGeoJSON(courts, selectedId);
      idMapRef.current = idMap;
      src.setData(fc);
    }
  }, [courts, selectedId]);

  // Keep the selected court in view: deep links and marker clicks should
  // pan (and gently zoom) to the court, offset away from the info panel.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const court = courtsRef.current.find((c) => c.id === selectedId);
    if (!court || court.lat == null || court.lon == null) return;

    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const fly = () =>
      map.flyTo({
        center: [court.lon as number, court.lat as number],
        zoom: Math.max(map.getZoom(), 13.5),
        padding: desktop
          ? { right: 400 }
          : { bottom: Math.round(window.innerHeight * 0.45) },
        duration: 900,
        essential: true,
      });
    if (map.isStyleLoaded()) fly();
    else map.once("load", fly);
  }, [selectedId]);

  // Theme change → native full-style swap; style.load re-adds the courts layers.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || themeRef.current === dark) return;
    themeRef.current = dark;
    map.setStyle(dark ? DARK_STYLE_URL : LIGHT_STYLE_URL);
  }, [dark]);

  return <div ref={containerRef} className="h-full w-full" />;
}
