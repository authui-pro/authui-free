import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import { ArtSvg, Card, SLAB, T_MUTED, WARN_DOT, WARN_TEXT, WARN_TINT } from "./teams-ui-scene-parts"

// Copyright (c) 2026 AuthUI · shared file 27a5b7d1 · MIT License · https://authui.pro/license

/**
 * UI fragments: a seat meter "15 of 15 seats · 0 free" filled to the end in amber, and an amber
 * "No seats left" note under it.
 */
export function SeatsFullMeterUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <ArtSvg width={220} height={132} scale={1.3}>
        <rect x="18" y="16" width="190" height="56" rx="10" className={SLAB} />
        <Card x={14} y={12} width={190} height={56} rx={10} />
        <text x="28" y="34" className="fill-foreground text-xs font-semibold">
          15 of 15 seats
        </text>
        <text x="190" y="34" textAnchor="end" className={T_MUTED}>
          0 free
        </text>
        <rect x="28" y="46" width="162" height="8" rx="4" className={WARN_DOT} />
        <rect x="40" y="86" width="152" height="34" rx="8" className={SLAB} />
        <Card x={36} y={82} width={152} height={34} rx={8} />
        <rect x="44" y="89" width="136" height="20" rx="6" className={WARN_TINT} />
        <circle cx="56" cy="99" r="4" className={WARN_DOT} />
        <text x="66" y="103.5" className={`${WARN_TEXT} text-xs font-semibold`}>
          No seats left
        </text>
      </ArtSvg>
    </SceneRoot>
  )
}
