import { useId, type ComponentProps } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 867f97d7 · MIT License · https://authui.pro/license

/**
 * Parts of the Teams & SSO UI fragments and scenes: flat SVG cards on the theme's tokens, one blue
 * accent and the status hues (amber pending, red revoked, green done) with their dark pairs.
 */

/** The accent: text, strokes and solid fills in blue. */
export const ACC_FILL = "fill-blue-600 dark:fill-blue-400"
export const ACC_STROKE = "stroke-blue-600 dark:stroke-blue-400"
/** The accent's soft tint (tiles, pills, halos). */
export const ACC_TINT = "fill-blue-500/12 dark:fill-blue-400/20"
/** Text on a solid accent fill. */
export const ON_ACC = "fill-white dark:fill-zinc-950"

/** Pending: amber tint, dark amber text, an amber dot. */
export const WARN_TINT = "fill-amber-500/16 dark:fill-amber-500/20"
export const WARN_TEXT = "fill-amber-800 dark:fill-amber-400"
export const WARN_DOT = "fill-amber-600 dark:fill-amber-400"
/** Revoked / cut: red tint and red strokes. */
export const BAD_TINT = "fill-red-500/12 dark:fill-red-500/20"
export const BAD_STROKE = "stroke-red-700 dark:stroke-red-400"
/** Done: green tint, text and dot. */
export const OK_TINT = "fill-emerald-500/15 dark:fill-emerald-500/18"
export const OK_TEXT = "fill-emerald-700 dark:fill-emerald-400"
export const OK_DOT = "fill-emerald-600 dark:fill-emerald-400"

/** Skeleton lines and the window dots. */
export const LINE = "fill-border dark:fill-input"
/** A muted 1.6px line icon (arrows, links, locks). */
export const ICON = "stroke-muted-foreground"
export const ICON_PROPS = {
  fill: "none",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

/** Text classes: 12px medium in the foreground, muted, mono. */
export const T = "fill-foreground text-xs font-medium"
export const T_MUTED = "fill-muted-foreground text-xs"
export const T_MONO = "fill-foreground font-mono text-xs"

/** The svg of a fragment, drawn on its grid and shown `scale` times larger. */
export function ArtSvg({
  width,
  height,
  scale,
  className,
  ...props
}: Omit<ComponentProps<"svg">, "width" | "height"> & {
  width: number
  height: number
  scale: number
}) {
  return (
    <svg
      width={width * scale}
      height={height * scale}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      className={cn("block overflow-visible", className)}
      {...props}
    />
  )
}

/**
 * An opaque card: the page colour under the card colour (a see-through card in a glass theme
 * stays solid), a hairline edge.
 */
export function Card({
  className,
  ...props
}: Omit<ComponentProps<"rect">, "x" | "y" | "width" | "height"> & {
  x: number
  y: number
  width: number
  height: number
}) {
  return (
    <>
      <rect {...props} className="fill-background" />
      <rect {...props} className={cn("fill-card stroke-border dark:stroke-input", className)} />
    </>
  )
}

/** The flat slab a raised card throws down and to the right. */
export const SLAB = "fill-foreground/6 dark:fill-foreground/20"

/** The demo people's flat portraits: hair colour and style, shirt, backdrop, glasses. */
const PEOPLE = {
  jordan: { bg: "#dbe4ff", shirt: "#3b5bdb", skin: "#e8b896", hair: "#5a3825", glasses: false },
  sam: { bg: "#d3f9d8", shirt: "#2b8a3e", skin: "#f5d0b5", hair: "#1f1a17", glasses: true },
} as const

/**
 * A round flat portrait (the same in light and dark: it is a photo, not UI): a backdrop, shoulders,
 * a face with dots for eyes and a smile.
 */
export function Face({
  who,
  x,
  y,
  size,
}: {
  who: keyof typeof PEOPLE
  x: number
  y: number
  size: number
}) {
  const clip = useId()
  const p = PEOPLE[who]
  const ink = "#1f1a17"
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="11 10 42 42">
      <clipPath id={clip}>
        <circle cx="32" cy="31" r="21" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect x="11" y="10" width="42" height="42" fill={p.bg} />
        <path d="M12 64c1-11 9-17 20-17s19 6 20 17z" fill={p.shirt} />
        <rect x="28" y="38" width="8" height="10" rx="3" fill={p.skin} />
        <ellipse cx="32" cy="29" rx="10" ry="11.5" fill={p.skin} />
        {who === "sam" ? (
          <path d="M22 28c-1-8 4-13 11-13 6 0 10 4 9 11-4-4-10-5-15-4l-5 6z" fill={p.hair} />
        ) : (
          <path d="M22 27c0-7 4-11 10-11s10 4 10 11c-2-3-5-5-10-5-4 0-7 2-10 5z" fill={p.hair} />
        )}
        <circle cx="28" cy="30" r="1.3" fill={ink} />
        <circle cx="36" cy="30" r="1.3" fill={ink} />
        <path
          d="M29 35.5c1.8 1.4 4.2 1.4 6 0"
          stroke={ink}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        {p.glasses && (
          <g stroke={ink} strokeWidth="1.3">
            <circle cx="28" cy="30" r="3.2" />
            <circle cx="36" cy="30" r="3.2" />
            <path d="M31.2 30h1.6" />
          </g>
        )}
      </g>
      <circle cx="32" cy="31" r="20.5" stroke="rgb(0 0 0 / 0.08)" strokeWidth="1" />
    </svg>
  )
}
