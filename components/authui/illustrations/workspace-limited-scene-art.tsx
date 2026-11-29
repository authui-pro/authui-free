import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file f12975f7 · MIT License · https://authui.pro/license

/** The soft drop under the raised parts. */
const LIFT =
  "drop-shadow-[0_10px_14px_rgb(30_40_80/0.16)] dark:drop-shadow-[0_10px_14px_rgb(0_0_0/0.5)]"

/** A sheet: opaque on the page colour (see-through cards stay solid), hairline border. */
function Sheet(props: ComponentProps<"rect">) {
  return (
    <>
      <rect {...props} className="fill-background" />
      <rect {...props} strokeWidth={1} className="fill-card stroke-border" />
    </>
  )
}

/**
 * Product scene: an app window dimmed behind a veil, a red lock tile with two rings over its
 * corner and a chip "$200.07 Failed" in front: the workspace is limited until the invoice is paid.
 */
export function WorkspaceLimitedSceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg width="272" height="150" viewBox="0 0 272 150" fill="none" className="block">
        <ellipse cx="128" cy="138" rx="96" ry="6" className="fill-foreground/8" />
        <g className={LIFT}>
          <Sheet x="36" y="18" width="168" height="112" rx="12" />
          <path d="M36 40h168" className="stroke-border" />
          <g className="fill-muted">
            <circle cx="50" cy="29" r="3.5" />
            <circle cx="62" cy="29" r="3.5" />
            <circle cx="74" cy="29" r="3.5" />
            <rect x="50" y="52" width="40" height="66" rx="6" />
            <rect x="100" y="52" width="90" height="8" rx="4" />
            <rect x="100" y="68" width="68" height="6" rx="3" />
            <rect x="100" y="86" width="90" height="32" rx="6" />
          </g>
          <path
            d="M37 40h166v78a11 11 0 0 1-11 11H48a11 11 0 0 1-11-11z"
            className="fill-card/55"
          />
        </g>
        <circle cx="206" cy="46" r="40" className="stroke-red-500/20" />
        <circle cx="206" cy="46" r="30" className="stroke-red-500/20" />
        <g className={LIFT}>
          <circle cx="206" cy="46" r="22" className="fill-red-500 dark:fill-red-400" />
          <g
            transform="translate(195 34) scale(0.92)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="stroke-white dark:stroke-[#1a0d0d]"
          >
            <rect width="18" height="11" x="3" y="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </g>
        </g>
        <g className={LIFT}>
          <Sheet x="128" y="96" width="120" height="36" rx="10" />
          <text x="142" y="119" className="fill-foreground text-[13px] font-semibold">
            $200.07
          </text>
          <rect x="196" y="105" width="42" height="18" rx="9" className="fill-red-500/14" />
          <text
            x="217"
            y="118"
            textAnchor="middle"
            className="fill-red-700 text-xs font-semibold dark:fill-red-300"
          >
            Failed
          </text>
        </g>
      </svg>
    </SceneRoot>
  )
}
