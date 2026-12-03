"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { TennisMap } from "@/components/tennis-map";
import { CourtInfoOverlay } from "@/components/court-info-overlay";
import { surfaceLabel } from "@/lib/season";
import { BOROUGHS } from "@/lib/boroughs";
import type { Court } from "@/lib/types";

// Surface filter options group brand/dataset variants under one label.
const SURFACES = ["hard", "clay", "har-tru"] as const;
const SURFACE_GROUPS: Record<string, string[]> = {
  hard: ["hard"],
  clay: ["clay"],
  "har-tru": ["har-tru", "hartro", "fast-dry"],
};

export function MapExperience({ courts }: { courts: Court[] }) {
  const params = useSearchParams();
  const router = useRouter();

  const [q, setQ] = useState("");
  const [borough, setBorough] = useState(params.get("borough") ?? "");
  const [surface, setSurface] = useState("");
  const [inOut, setInOut] = useState("");
  const [accessible, setAccessible] = useState(false);
  const [minCourts, setMinCourts] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(params.get("court"));
  const [showFilters, setShowFilters] = useState(false);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const filtered = useMemo(() => {
    let out = [...courts];
    const query = q.trim().toLowerCase();
    if (query) {
      out = out.filter(
        (c) =>
          (c.displayName ?? c.name).toLowerCase().includes(query) ||
          c.location.toLowerCase().includes(query)
      );
    }
    if (borough) out = out.filter((c) => c.borough === borough);
    if (surface) {
      const group = SURFACE_GROUPS[surface] ?? [surface];
      out = out.filter(
        (c) =>
          group.includes(c.surface ?? "") ||
          c.surfaceBreakdown?.some((b) => group.includes(b.surface))
      );
    }
    if (inOut) out = out.filter((c) => c.indoorOutdoor === inOut);
    if (accessible) out = out.filter((c) => c.accessible);
    if (minCourts > 0) out = out.filter((c) => c.courts >= minCourts);
    return out;
  }, [courts, q, borough, surface, inOut, accessible, minCourts]);

  const selected = useMemo(() => courts.find((c) => c.id === selectedId) ?? null, [courts, selectedId]);

  function setUrl(next: Record<string, string | null>) {
    const p = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(next)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    router.replace(`/map?${p.toString()}`, { scroll: false });
  }

  return (
    <div className="fixed inset-0 z-0">
      <TennisMap
        courts={filtered}
        selectedId={selectedId}
        onSelect={(id) => {
          setSelectedId(id);
          setUrl({ court: id });
        }}
        dark={mounted && resolvedTheme === "dark"}
      />

      {/* Brand chip (map page has no header) */}
      <a
        href="/"
        className="absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-xl border border-line bg-raised/95 px-3 py-2 font-display text-lg shadow-lg backdrop-blur transition-colors hover:bg-chalk"
      >
        NYC <span className="text-court">Tennis</span>
      </a>

      {/* Floating search + filters */}
      <div className="pointer-events-none absolute left-1/2 top-4 z-20 w-[min(94vw,720px)] -translate-x-1/2 sm:left-auto sm:right-4 sm:translate-x-0">
        <div className="pointer-events-auto rounded-2xl border border-line bg-raised/95 p-3 shadow-xl backdrop-blur">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search courts by name or neighborhood…"
                className="w-full rounded-xl border border-line bg-paper py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-court/40"
              />
            </div>
            <button
              onClick={() => setShowFilters((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-medium text-ink-soft hover:bg-chalk"
              aria-expanded={showFilters}
            >
              <SlidersHorizontal size={14} /> Filters
            </button>
          </div>

          {showFilters && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
              <select value={borough} onChange={(e) => setBorough(e.target.value)} className="rounded-lg border border-line bg-paper px-2 py-1.5 text-sm">
                <option value="">All boroughs</option>
                {Object.values(BOROUGHS).map((b) => (
                  <option key={b.slug} value={b.name}>{b.name}</option>
                ))}
              </select>
              <select value={surface} onChange={(e) => setSurface(e.target.value)} className="rounded-lg border border-line bg-paper px-2 py-1.5 text-sm">
                <option value="">All surfaces</option>
                {SURFACES.map((s) => (
                  <option key={s} value={s}>{surfaceLabel(s)}</option>
                ))}
              </select>
              <select value={inOut} onChange={(e) => setInOut(e.target.value)} className="rounded-lg border border-line bg-paper px-2 py-1.5 text-sm">
                <option value="">Indoor & outdoor</option>
                <option value="outdoor">Outdoor</option>
                <option value="indoor">Indoor</option>
              </select>
              <select value={String(minCourts)} onChange={(e) => setMinCourts(Number(e.target.value))} className="rounded-lg border border-line bg-paper px-2 py-1.5 text-sm">
                <option value="0">Any count</option>
                <option value="2">2+</option>
                <option value="4">4+</option>
                <option value="8">8+</option>
                <option value="12">12+</option>
              </select>
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={accessible}
                  onChange={(e) => setAccessible(e.target.checked)}
                  className="h-4 w-4 rounded border-line"
                />
                Accessible
              </label>
              {(q || borough || surface || inOut || accessible || minCourts > 0) && (
                <button
                  onClick={() => { setQ(""); setBorough(""); setSurface(""); setInOut(""); setAccessible(false); setMinCourts(0); }}
                  className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-clay hover:underline"
                >
                  <X size={12} /> Clear
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results count + permit link */}
      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2">
        <span className="rounded-xl border border-line bg-raised/95 px-3 py-1.5 text-xs font-medium text-ink-soft shadow-lg backdrop-blur">
          {filtered.length} of {courts.length} venues
        </span>
        <a
          href="/permit-guide"
          className="rounded-xl border border-line bg-raised/95 px-3 py-1.5 text-xs font-medium text-ink shadow-lg backdrop-blur transition-colors hover:bg-chalk"
        >
          Permit guide
        </a>
      </div>

      {selected && (
        <CourtInfoOverlay court={selected} onClose={() => { setSelectedId(null); setUrl({ court: null }); }} />
      )}
    </div>
  );
}
