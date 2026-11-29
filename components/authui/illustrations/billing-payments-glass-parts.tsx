import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 3d7eeb3f · MIT License · https://authui.pro/license

/**
 * Frosted glass for the payment pictures (a wallet, a VAT tile): a glass body (white to a cool
 * grey, a hairline edge, a white sheen from the top), two soft colour blobs behind it, a shadow
 * under it and one saturated accent gradient for the hero.
 */
export const PAY_GLASS = {
  edge: "stroke-[#14161a]/12 dark:stroke-white/14",
  line: "stroke-[#14161a]/14 dark:stroke-white/16",
  ok: "fill-emerald-500 dark:fill-emerald-400",
  text: "fill-foreground",
} as const

/** Blob, body and accent colours of a tone: `blue` (blue → violet) or `indigo` (indigo → violet). */
const STOP = {
  blue: {
    b1: "text-[#8fb0ff]/75 dark:text-[#3d58b8]/60",
    b2: "text-[#cdb0ff]/75 dark:text-[#6a44a8]/60",
    a1: "text-[#5b8cff] dark:text-[#4f74e6]",
    a2: "text-[#7c5cff] dark:text-[#6a4fd6]",
  },
  indigo: {
    b1: "text-[#8fa0ff]/75 dark:text-[#4650c8]/60",
    b2: "text-[#c4aaff]/75 dark:text-[#7846c8]/55",
    a1: "text-[#6b7cff] dark:text-[#5b6cf0]",
    a2: "text-[#8b5cf6] dark:text-[#7c4ee6]",
  },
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
 * The gradients of a payment glass picture, under `id`: `-b1`, `-b2` blobs, `-sh` shadow, `-t`
 * glass body, `-w` sheen, `-a` the accent (top left to bottom right).
 */
export function PayGlassDefs({ id, tone }: { id: string; tone: "blue" | "indigo" }) {
  const hue = STOP[tone]
  return (
    <defs>
      <Radial id={`${id}-b1`} tone={hue.b1} />
      <Radial id={`${id}-b2`} tone={hue.b2} />
      <Radial id={`${id}-sh`} tone={STOP.shadow} />
      <linearGradient id={`${id}-t`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="currentColor" className={STOP.hi} />
        <stop offset="1" stopColor="currentColor" className={STOP.lo} />
      </linearGradient>
      <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0" stopColor="currentColor" className={STOP.sheen} />
        <stop offset="0.55" stopColor="currentColor" stopOpacity="0" className={STOP.sheen} />
      </linearGradient>
      <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="currentColor" className={hue.a1} />
        <stop offset="1" stopColor="currentColor" className={hue.a2} />
      </linearGradient>
    </defs>
  )
}

/** A payment glass picture: a 240×150 drawing shown at 288×180. */
export function PayGlassScene({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        width="288"
        height="180"
        viewBox="0 0 240 150"
        fill="none"
        className="block overflow-visible"
      >
        {children}
      </svg>
    </SceneRoot>
  )
}
