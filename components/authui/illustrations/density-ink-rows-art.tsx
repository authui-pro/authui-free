import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 39eb9f42 · MIT License · https://authui.pro/license

type Density = "comfortable" | "compact"

/** Rows of a list as ink: a dot and a line each, roomy or packed. */
const ROWS: Record<Density, { y: number; r: number; end: number }[]> = {
  comfortable: [
    { y: 16, r: 5, end: 110 },
    { y: 40, r: 5, end: 110 },
    { y: 64, r: 5, end: 110 },
  ],
  compact: [
    { y: 10, r: 3.5, end: 110 },
    { y: 24, r: 3.5, end: 118 },
    { y: 38, r: 3.5, end: 102 },
    { y: 52, r: 3.5, end: 110 },
    { y: 66, r: 3.5, end: 118 },
  ],
}

/**
 * Inked list rows: three roomy rows (Comfortable) and five packed ones (Compact). Pass `density`
 * to draw one sketch for a density card; without it both stand side by side.
 */
export function DensityInkRowsArt({
  density,
  ...props
}: ComponentProps<"div"> & { density?: Density }) {
  const sketches: readonly Density[] = density ? [density] : ["comfortable", "compact"]
  const width = sketches.length * 136
  return (
    <SceneRoot {...props}>
      <svg
        viewBox={`0 0 ${String(width)} 78`}
        width={width}
        height="78"
        fill="none"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-foreground block overflow-visible"
      >
        {sketches.map((d, index) => (
          <g key={d} transform={`translate(${String(index * 136)} 0)`}>
            {ROWS[d].map((row) => (
              <g key={row.y}>
                <circle cx="16" cy={row.y} r={row.r} />
                <path
                  d={`M30 ${String(row.y)} C60 ${String(row.y + 1)} 90 ${String(row.y - 1)} ${String(row.end)} ${String(row.y)}`}
                />
              </g>
            ))}
          </g>
        ))}
      </svg>
    </SceneRoot>
  )
}
