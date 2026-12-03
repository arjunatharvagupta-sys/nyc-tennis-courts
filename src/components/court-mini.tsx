// Tiny top-down tennis court diagrams, color-coded by surface.
// Pure SVG so they scale crisply everywhere and cost nothing to load.

export const SURFACE_COLORS: Record<string, { bg: string; line: string }> = {
  hard: { bg: "#2f6ea5", line: "#e8e4da" },
  clay: { bg: "#c4552d", line: "#f3e8dc" },
  "har-tru": { bg: "#c4552d", line: "#f3e8dc" },
  grass: { bg: "#4a7c59", line: "#eef0e4" },
  carpet: { bg: "#3d7a6e", line: "#e6efec" },
  "all-weather": { bg: "#33556e", line: "#e8e4da" },
  "fast-dry": { bg: "#c4552d", line: "#f3e8dc" },
  hartro: { bg: "#c4552d", line: "#f3e8dc" },
  mixed: { bg: "#6b5d8c", line: "#e9e4f2" },
};

export function CourtMini({
  kind,
  className = "",
}: {
  kind: string | null;
  className?: string;
}) {
  const c = SURFACE_COLORS[kind ?? ""] ?? SURFACE_COLORS.hard;
  return (
    <svg
      viewBox="0 0 120 80"
      className={className}
      role="img"
      aria-label={`${kind ?? "hard"} tennis court diagram`}
    >
      <rect width="120" height="80" rx="4" fill={c.bg} />
      {/* singles sidelines */}
      <line x1="12" y1="4" x2="12" y2="76" stroke={c.line} strokeWidth="1.5" />
      <line x1="108" y1="4" x2="108" y2="76" stroke={c.line} strokeWidth="1.5" />
      {/* doubles alleys */}
      <rect x="4" y="4" width="112" height="72" fill="none" stroke={c.line} strokeWidth="1.5" />
      {/* service boxes */}
      <line x1="12" y1="24" x2="108" y2="24" stroke={c.line} strokeWidth="1" />
      <line x1="12" y1="56" x2="108" y2="56" stroke={c.line} strokeWidth="1" />
      <line x1="30" y1="24" x2="30" y2="56" stroke={c.line} strokeWidth="1" />
      <line x1="90" y1="24" x2="90" y2="56" stroke={c.line} strokeWidth="1" />
      {/* net */}
      <line x1="2" y1="40" x2="118" y2="40" stroke={c.line} strokeWidth="2.5" />
    </svg>
  );
}

export function CourtDiagram({ kind, className }: { kind: string | null; className?: string }) {
  return <CourtMini kind={kind} className={className ?? "h-auto w-full rounded-xl"} />;
}
