"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ChevronDown, Clock, ExternalLink, MapPin, Navigation, Phone, X } from "lucide-react";
import type { Court, SeasonPeriod } from "@/lib/types";
import { seasonDates, seasonStatus, titleCase, surfaceLabel } from "@/lib/season";
import { BOROUGHS } from "@/lib/boroughs";
import { SURFACE_COLORS } from "@/components/court-mini";

function periodCount(p: SeasonPeriod): string | null {
  if (p.indoor != null && p.outdoor != null) return `${p.indoor} indoor + ${p.outdoor} outdoor`;
  if (p.indoor != null) return `${p.indoor} indoor`;
  if (p.outdoor != null) return `${p.outdoor} outdoor`;
  return null;
}

function Collapsible({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <details className="group rounded-2xl border border-line bg-raised">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="text-sm font-semibold">{title}{count != null && <span className="ml-1.5 font-normal text-ink-soft">({count})</span>}</span>
        <ChevronDown size={16} className="text-ink-soft transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-4 pb-4 pt-1">{children}</div>
    </details>
  );
}

function surfaceDot(surface: string | null | undefined) {
  const c = SURFACE_COLORS[surface ?? ""] ?? SURFACE_COLORS.hard;
  return <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c.bg }} />;
}

export function CourtInfoOverlay({ court, onClose }: { court: Court; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const b = BOROUGHS[court.borough as keyof typeof BOROUGHS];
  const season = seasonStatus(court);
  const { open, close } = seasonDates(new Date().getUTCFullYear());
  const name = court.displayName ?? court.name;

  // Court TYPE only — no counts, no brand names. Total court count is shown separately.
  const types = court.surfaceBreakdown?.length
    ? Array.from(new Set(court.surfaceBreakdown.map((sb) => surfaceLabel(sb.surface)))).join(" · ")
    : court.surface
      ? surfaceLabel(court.surface)
      : "Hard";

  const telHref = court.phone ? `tel:${court.phone.replace(/[^0-9+]/g, "")}` : null;
  const dirHref =
    court.lat != null && court.lon != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${court.lat},${court.lon}`
      : null;

  const hoursTile = court.hours
    ? { main: court.hours.replace(/\s*daily\s*/i, " daily"), sub: null }
    : court.source === "nyc-parks"
      ? { main: `${open.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${close.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`, sub: season.label === "open" ? "Season open now" : "Season closed now" }
      : { main: "Call for hours", sub: null };

  const hasIndoor = court.indoorOutdoor === "indoor" || !!court.season?.periods?.some((p) => p.indoor != null);
  const hasOutdoor = court.indoorOutdoor === "outdoor" || !!court.season?.periods?.some((p) => p.outdoor != null);
  const courtCountLine = `${court.courts} court${court.courts === 1 ? "" : "s"}${hasIndoor && hasOutdoor ? " · indoor & outdoor" : hasIndoor ? " · indoor" : ""}`;
  const hasBreakdown = !!court.surfaceBreakdown?.length || !!court.season || court.source === "nyc-parks";
  const hasDetails = !!(court.features?.length || court.notes);

  return (
    <>
      <button aria-label="Close court info" onClick={onClose} className="absolute inset-0 z-30 cursor-default bg-black/20 md:hidden" />

      <aside
        role="dialog"
        aria-label={`${name} details`}
        className="absolute inset-x-0 bottom-0 z-40 max-h-[85vh] overflow-y-auto rounded-t-3xl border border-line bg-paper shadow-2xl
                   md:inset-y-0 md:left-auto md:right-0 md:h-full md:max-h-none md:w-[380px] md:rounded-none md:rounded-l-3xl md:border-y-0 md:border-r-0"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 border-b border-line bg-paper/95 px-5 pb-4 pt-4 backdrop-blur">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: b?.color }}>
              {b?.name ?? court.borough} · {court.source === "nyc-parks" ? "NYC Parks" : "Private club"}
            </p>
            <button onClick={onClose} className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-soft hover:bg-chalk" aria-label="Close">
              <X size={18} />
            </button>
          </div>
          <h2 className="mt-0.5 font-display text-2xl leading-tight">{name}</h2>
        </div>

        {/* Body */}
        <div className="space-y-4 px-5 py-4">
          {/* THE FOUR KEY FACTS */}
          <div className="grid grid-cols-2 gap-2">
            {/* Hours */}
            <div className="rounded-2xl border border-line bg-raised p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                <Clock size={12} /> Hours
              </p>
              <p className="mt-1 text-sm font-semibold leading-snug">{hoursTile.main}</p>
              {hoursTile.sub && <p className="mt-0.5 text-[11px] font-medium text-court">{hoursTile.sub}</p>}
            </div>

            {/* Court type */}
            <div className="rounded-2xl border border-line bg-raised p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                {surfaceDot(court.surfaceBreakdown ? court.surfaceBreakdown[0]?.surface : court.surface)} Court type
              </p>
              <p className="mt-1 text-sm font-semibold leading-snug">{types}</p>
              <p className="mt-0.5 text-[11px] text-ink-soft">{courtCountLine}</p>
            </div>

            {/* Call — the primary action, styled strongest */}
            {telHref ? (
              <a
                href={telHref}
                className="flex flex-col justify-center rounded-2xl bg-court p-3 text-white shadow-sm transition-transform hover:-translate-y-0.5"
              >
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/75">
                  <Phone size={12} /> Call
                </p>
                <p className="mt-1 text-sm font-semibold leading-snug">{court.phone}</p>
                <p className="mt-0.5 text-[11px] text-white/70">Fastest for hours & availability</p>
              </a>
            ) : (
              <div className="flex flex-col justify-center rounded-2xl border border-line bg-raised p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-soft">Call</p>
                <p className="mt-1 text-sm font-semibold">No phone listed</p>
                <p className="mt-0.5 text-[11px] text-ink-soft">Check the official site</p>
              </div>
            )}
          </div>

          {/* Secondary actions row */}
          <div className="flex gap-2">
            {dirHref && (
              <a
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-raised px-4 py-2 text-sm font-medium text-ink hover:bg-chalk"
                href={dirHref}
                target="_blank"
                rel="noreferrer"
              >
                <Navigation size={14} /> Directions
              </a>
            )}
            {court.website && (
              <a
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-raised px-4 py-2 text-sm font-medium text-ink hover:bg-chalk"
                href={court.website}
                target="_blank"
                rel="noreferrer"
              >
                Website
              </a>
            )}
          </div>

          {/* Address — one quiet line */}
          <p className="flex items-start gap-1.5 text-xs leading-snug text-ink-soft">
            <MapPin size={12} className="mt-0.5 shrink-0" /> {court.location}
          </p>

          {/* Details, on demand */}
          {hasBreakdown && (
            <Collapsible title="Courts & access">
              {court.surfaceBreakdown && (
                <ul className="space-y-1.5 text-sm">
                  {court.surfaceBreakdown.map((sb) => (
                    <li key={sb.surface + (sb.detail ?? "")} className="flex items-center gap-2">
                      {surfaceDot(sb.surface)}
                      <span><span className="font-semibold">{sb.count}×</span> {titleCase(sb.surface)}</span>
                      {sb.detail && <span className="text-ink-soft"> — {sb.detail}</span>}
                    </li>
                  ))}
                </ul>
              )}
              {court.youthCourts != null && <p className="mt-2 text-xs text-ink-soft">Includes {court.youthCourts} 36-foot youth courts.</p>}
              {court.surfaceBreakdownNote && <p className="mt-2 text-xs text-ink-soft">{court.surfaceBreakdownNote}</p>}
              {court.season && (
                <>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{court.season.summary}</p>
                  {court.season.periods && (
                    <ul className="mt-2 space-y-1.5">
                      {court.season.periods.map((p, i) => (
                        <li key={i} className="rounded-xl bg-chalk px-3 py-1.5 text-xs">
                          <span className="font-medium">{p.label}</span>
                          {periodCount(p) && <span className="ml-1.5 font-medium text-court">{periodCount(p)}</span>}
                          {p.note && <span className="block text-ink-soft">{p.note}</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                  {court.season.operator && <p className="mt-2 text-xs text-ink-soft">Operated by {court.season.operator}</p>}
                </>
              )}
              {!court.season && court.source === "nyc-parks" && court.indoorOutdoor === "outdoor" && (
                <p className="mt-3 text-xs text-ink-soft">
                  Season {open.toLocaleDateString("en-US", { month: "short", day: "numeric" })} –{" "}
                  {close.toLocaleDateString("en-US", { month: "short", day: "numeric" })}{" "}
                  <span className={season.label === "open" ? "text-grass" : "text-clay"}>({season.label})</span>.{" "}
                  <Link className="font-medium text-clay hover:underline" href="/permit-guide">Permit guide →</Link>
                </p>
              )}
            </Collapsible>
          )}

          {hasDetails && (
            <Collapsible title={court.features?.length ? "Amenities" : "Notes"} count={court.features?.length}>
              {court.features?.length ? (
                <>
                  <ul className="grid gap-1.5">
                    {court.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-clay" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {court.notes && <p className="mt-3 text-xs leading-relaxed text-ink-soft">{court.notes}</p>}
                </>
              ) : (
                <div className="space-y-2 text-sm leading-relaxed text-ink-soft">
                  {court.notes?.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
                </div>
              )}
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                {court.detailSourceUrl && (
                  <a className="inline-flex items-center gap-1 text-ink-soft underline hover:text-ink" href={court.detailSourceUrl} target="_blank" rel="noreferrer">
                    {new URL(court.detailSourceUrl).hostname.replace("www.", "")} <ExternalLink size={10} />
                  </a>
                )}
                {court.website && (
                  <a className="inline-flex items-center gap-1 text-ink-soft underline hover:text-ink" href={court.website} target="_blank" rel="noreferrer">
                    official site <ExternalLink size={10} />
                  </a>
                )}
              </div>
            </Collapsible>
          )}
        </div>
      </aside>
    </>
  );
}
