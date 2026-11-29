import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 9401d232 · MIT License · https://authui.pro/license

/**
 * Frosted glass for the two-factor pictures: a glass body (white to a cool grey, a hairline edge, a
 * white sheen from the top), two soft colour blobs behind it and a shadow under it.
 */
export const GLASS_TF = {
  edge: "stroke-[#14161a]/12 dark:stroke-white/14",
  screen: "fill-[#f5f7fc] dark:fill-[#14171d]",
  screen2: "fill-[#e8ecf6] dark:fill-[#1b1f27]",
  ink: "fill-[#1c2a52] dark:fill-[#e6ebff]",
  accent: "fill-[#3b6cf6] dark:fill-[#8ea4ff]",
  accentLine: "fill-none stroke-[#3b6cf6] dark:stroke-[#8ea4ff]",
  onAccent: "fill-white dark:fill-[#0d0e11]",
  onAccentLine: "fill-none stroke-white dark:stroke-[#0d0e11]",
  red: "fill-[#e5484d] dark:fill-[#ff7b7b]",
  track: "fill-none stroke-[#14161a]/12 dark:stroke-white/14",
  shackle: "fill-none stroke-[#c3cad8] dark:stroke-[#59616f]",
  muted: "fill-muted-foreground",
  mutedLine: "stroke-muted-foreground",
} as const

const STOP = {
  b1: "text-[#8fb0ff]/75 dark:text-[#3d58b8]/60",
  b2: "text-[#cdb0ff]/75 dark:text-[#6a44a8]/60",
  r1: "text-[#ffaaa3]/75 dark:text-[#a33a3a]/60",
  r2: "text-[#ffc9a1]/75 dark:text-[#9a5a2a]/60",
  shadow: "text-[#1e2850]/22 dark:text-black/55",
  hi: "text-white dark:text-[#3a404d]",
  lo: "text-[#eaeef7] dark:text-[#1f232b]",
  sheen: "text-white/55 dark:text-white/12",
}

function Radial({ id, tone }: { id: string; tone: string }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor="currentColor" className={tone} />
      <stop offset="1" stopColor="currentColor" stopOpacity="0" className={tone} />
    </radialGradient>
  )
}

/**
 * The gradients of a glass picture, under `id`: `-b1`, `-b2` blobs (blue/violet, or `warm`
 * red/peach), `-sh` shadow, `-t` glass body, `-w` sheen (direction `x2`, fading out at `end`).
 */
export function GlassDefs({
  id,
  warm = false,
  x2 = 0.5,
  end = 0.55,
}: {
  id: string
  warm?: boolean
  x2?: number
  end?: number
}) {
  return (
    <defs>
      <Radial id={`${id}-b1`} tone={warm ? STOP.r1 : STOP.b1} />
      <Radial id={`${id}-b2`} tone={warm ? STOP.r2 : STOP.b2} />
      <Radial id={`${id}-sh`} tone={STOP.shadow} />
      <linearGradient id={`${id}-t`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="currentColor" className={STOP.hi} />
        <stop offset="1" stopColor="currentColor" className={STOP.lo} />
      </linearGradient>
      <linearGradient id={`${id}-w`} x1="0" y1="0" x2={x2} y2="1">
        <stop offset="0" stopColor="currentColor" className={STOP.sheen} />
        <stop offset={end} stopColor="currentColor" stopOpacity="0" className={STOP.sheen} />
      </linearGradient>
    </defs>
  )
}

/** A glass picture: one 240×150 SVG drawn 1:1. */
export function GlassScene({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg width="240" height="150" viewBox="0 0 240 150" className="block overflow-visible">
        {children}
      </svg>
    </SceneRoot>
  )
}
