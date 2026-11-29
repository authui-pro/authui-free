import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 51a06ee2 · MIT License · https://authui.pro/license

const SHADOW =
  "drop-shadow-[0_10px_18px_rgb(0_0_0/0.12)] dark:drop-shadow-[0_10px_18px_rgb(0_0_0/0.45)]"
const ACCENT = "fill-blue-600 dark:fill-blue-500"
const AVATAR = "fill-foreground/12 dark:fill-foreground/25"
const AVATAR_TINT = "fill-blue-500/35 dark:fill-blue-400/45"

/** An opaque sheet: the page colour under the card colour, hairline border. */
function Sheet(props: ComponentProps<"rect">) {
  return (
    <>
      <rect {...props} className="fill-background" />
      <rect {...props} strokeWidth={1} className="fill-card stroke-border" />
    </>
  )
}

/** A plan sheet: the Team tile, member avatars, a seats bar and a "Dec 27" renewal chip. */
export function TeamPlanSheetSceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg viewBox="0 0 280 170" fill="none" className="h-[170px] w-[280px] overflow-visible">
        <rect
          x="62"
          y="8"
          width="176"
          height="118"
          rx="12"
          strokeWidth={1}
          className="fill-muted stroke-border"
        />
        <g className={SHADOW}>
          <Sheet x="30" y="24" width="186" height="128" rx="12" />
        </g>
        <rect x="46" y="40" width="30" height="30" rx="8" className={ACCENT} />
        <g
          transform="translate(52 46) scale(0.75)"
          stroke="#fff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
          <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
          <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
        </g>
        <text x="86" y="53" className="fill-foreground text-sm font-semibold">
          Team
        </text>
        <rect x="86" y="60" width="64" height="6" rx="3" className="fill-muted" />
        <path d="M46 84h154" className="stroke-border" />
        <g strokeWidth="2" className="stroke-card">
          <circle cx="58" cy="104" r="11" className={AVATAR} />
          <circle cx="74" cy="104" r="11" className={AVATAR_TINT} />
          <circle cx="90" cy="104" r="11" className={AVATAR} />
          <circle cx="106" cy="104" r="11" className={AVATAR_TINT} />
        </g>
        <text x="124" y="108.5" className="fill-muted-foreground text-xs font-medium">
          +4
        </text>
        <rect x="46" y="128" width="120" height="6" rx="3" className="fill-muted" />
        <rect x="46" y="128" width="96" height="6" rx="3" className={ACCENT} />
        <g className={SHADOW}>
          <Sheet x="176" y="78" width="100" height="36" rx="10" />
        </g>
        <g
          transform="translate(187 88) scale(0.667)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-blue-600 dark:stroke-blue-400"
        >
          <path d="M8 2v4M16 2v4M3 10h18" />
          <rect width="18" height="18" x="3" y="4" rx="2" />
        </g>
        <text x="209" y="100.5" className="fill-foreground text-xs font-medium">
          Dec 27
        </text>
      </svg>
    </SceneRoot>
  )
}
