import type { ComponentProps } from "react"

import { DATA_SCENE as S, DataScene, DataSheet } from "./data-scene-parts"

// Copyright (c) 2026 AuthUI · shared file beeff40c · MIT License · https://authui.pro/license

const WARN = "fill-amber-600 dark:fill-amber-400"

/**
 * A per-minute limit sheet with its meter full ("100 / min") over a tilted sheet behind, and an
 * amber stopwatch tile on its corner: the window ran out, wait for the reset.
 */
export function DailyLimitStopwatchSceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <DataScene width={280} height={160} viewBox="0 0 280 160" className={className} {...props}>
      <rect
        x="40"
        y="48"
        width="150"
        height="100"
        rx="12"
        transform="rotate(-8 115 98)"
        strokeWidth={1}
        className="fill-muted stroke-border"
      />
      <rect x="62" y="40" width="168" height="104" rx="12" className={S.shadow} />
      <DataSheet x="58" y="34" width="168" height="104" rx="12" />
      <text x="74" y="60" className="fill-foreground text-xs font-semibold">
        Per minute
      </text>
      <rect x="74" y="70" width="64" height="6" rx="3" className={S.skeleton} />
      <rect x="74" y="90" width="136" height="10" rx="5" className={WARN} />
      <text x="74" y="122" className="fill-muted-foreground text-xs font-medium tabular-nums">
        100 / min
      </text>
      <rect x="193" y="19" width="56" height="56" rx="14" className={S.shadow} />
      <rect x="190" y="14" width="56" height="56" rx="14" className={WARN} />
      <g
        transform="translate(204 28) scale(1.17)"
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-white dark:stroke-zinc-900"
      >
        <path d="M10 2h4" />
        <path d="m12 14 3-3" />
        <circle cx="12" cy="14" r="8" />
      </g>
    </DataScene>
  )
}
