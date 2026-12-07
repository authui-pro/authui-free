import type { ComponentProps, ReactNode } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file db168ad3 · MIT License · https://authui.pro/license

/**
 * Frosted glass for the Teams & SSO pictures: glass bodies (white to a cool grey, a hairline
 * edge, a white sheen from the top), frosted chips, soft colour blobs behind them, a shadow under
 * them and one saturated accent gradient for the hero tile.
 */
export const TEAM_GLASS = {
  /** Hairline edge of a glass body. */
  edge: "stroke-[#14161a]/12 dark:stroke-white/14",
  /** A skeleton line on a glass body. */
  bar: "fill-[#62666f]/30 dark:fill-[#9aa0ab]/35",
  /** A frosted chip or plate over the picture. */
  frost: "fill-white/80 stroke-[#14161a]/10 dark:fill-[#3c4054]/85 dark:stroke-white/18",
  /** A paper card behind the hero (invites): its fill and edge, and the ink drawn on it. */
  paper: "fill-white/85 stroke-[#dfe3ee] dark:fill-[#2a2e38]/90 dark:stroke-[#454b59]",
  paperInk: "fill-[#dfe3ee] dark:fill-[#454b59]",
  paperLine: "stroke-[#dfe3ee] dark:stroke-[#454b59]",
  /** A card in the page's own colours with a skeleton line on it. */
  card: "fill-card/80 stroke-foreground/14",
  cardBar: "fill-foreground/18",
  /** Text on glass and on chips. */
  text: "fill-foreground text-xs font-semibold",
  /** Success green (a check badge). */
  ok: "fill-[#16a34a] dark:fill-[#22c55e]",
} as const

/** Blob, glow and accent colours of a tone. */
const TONES = {
  /** Blue → violet (domains, SSO). */
  blue: {
    a1: "text-[#5b8cff] dark:text-[#4f74e6]",
    a2: "text-[#7c5cff] dark:text-[#6a4fd6]",
    b1: "text-[#8fb0ff]/75 dark:text-[#3d58b8]/60",
    b2: "text-[#cdb0ff]/75 dark:text-[#6a44a8]/60",
    glow: "text-[#8fa0ff]/55 dark:text-[#4650c8]/50",
  },
  /** Indigo → violet (organizations, ownership). */
  indigo: {
    a1: "text-[#6b7cff] dark:text-[#5b6cf0]",
    a2: "text-[#8b5cf6] dark:text-[#7c4ee6]",
    b1: "text-[#8fa0ff]/75 dark:text-[#4650c8]/60",
    b2: "text-[#c4aaff]/75 dark:text-[#7846c8]/55",
    glow: "text-[#8fa0ff]/55 dark:text-[#4650c8]/50",
  },
  /** Bright blue → purple (invitations, teams). */
  iris: {
    a1: "text-[#4f7cff] dark:text-[#5b7fff]",
    a2: "text-[#8b5cf6] dark:text-[#9b6dff]",
    b1: "text-[#8fb0ff]/75 dark:text-[#3d58b8]/60",
    b2: "text-[#cdb0ff]/75 dark:text-[#6a44a8]/60",
    glow: "text-[#8b9cff]/50 dark:text-[#5b6cff]/50",
  },
  /** Blue → deep violet, a lighter violet in dark (member rows, guests). */
  violet: {
    a1: "text-[#4f7cff] dark:text-[#5b7fff]",
    a2: "text-[#5a37ee] dark:text-[#b3a1ff]",
    b1: "text-[#4f7cff]/32 dark:text-[#5b7fff]/32",
    b2: "text-[#5a37ee]/25 dark:text-[#b3a1ff]/25",
    glow: "text-[#4f7cff]/32 dark:text-[#5b7fff]/32",
  },
} as const

export type TeamGlassTone = keyof typeof TONES

/** The accent ends of each tone as literal fill / stroke classes (a sparkle, an icon on a chip). */
const ACCENT = {
  blue: {
    fill: ["fill-[#5b8cff] dark:fill-[#4f74e6]", "fill-[#7c5cff] dark:fill-[#6a4fd6]"],
    stroke: ["stroke-[#5b8cff] dark:stroke-[#4f74e6]", "stroke-[#7c5cff] dark:stroke-[#6a4fd6]"],
  },
  indigo: {
    fill: ["fill-[#6b7cff] dark:fill-[#5b6cf0]", "fill-[#8b5cf6] dark:fill-[#7c4ee6]"],
    stroke: ["stroke-[#6b7cff] dark:stroke-[#5b6cf0]", "stroke-[#8b5cf6] dark:stroke-[#7c4ee6]"],
  },
  iris: {
    fill: ["fill-[#4f7cff] dark:fill-[#5b7fff]", "fill-[#8b5cf6] dark:fill-[#9b6dff]"],
    stroke: ["stroke-[#4f7cff] dark:stroke-[#5b7fff]", "stroke-[#8b5cf6] dark:stroke-[#9b6dff]"],
  },
  violet: {
    fill: ["fill-[#4f7cff] dark:fill-[#5b7fff]", "fill-[#5a37ee] dark:fill-[#b3a1ff]"],
    stroke: ["stroke-[#4f7cff] dark:stroke-[#5b7fff]", "stroke-[#5a37ee] dark:stroke-[#b3a1ff]"],
  },
} as const

/** The accent of a tone as a fill class: its start (`a1`) or end (`a2`). */
export const toneFill = (tone: TeamGlassTone, end: "a1" | "a2" = "a1") =>
  ACCENT[tone].fill[end === "a1" ? 0 : 1]

/** The accent of a tone as a stroke class: its start (`a1`) or end (`a2`). */
export const toneStroke = (tone: TeamGlassTone, end: "a1" | "a2" = "a1") =>
  ACCENT[tone].stroke[end === "a1" ? 0 : 1]

const SHADOW = "text-[#1e2850]/22 dark:text-black/55"
const HI = "text-white dark:text-[#3a404d]"
const LO = "text-[#eaeef7] dark:text-[#1f232b]"

function Radial({ id, tone }: { id: string; tone: string }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor="currentColor" className={tone} />
      <stop offset="1" stopColor="currentColor" stopOpacity="0" className={tone} />
    </radialGradient>
  )
}

/**
 * The gradients of a Teams glass picture, under `id`: `-b1`, `-b2` blobs, `-gw` glow, `-sh`
 * shadow, `-t` glass body, `-w` white sheen, `-a` the accent (top left to bottom right).
 */
export function TeamGlassDefs({ id, tone }: { id: string; tone: TeamGlassTone }) {
  const hue = TONES[tone]
  return (
    <defs>
      <Radial id={`${id}-b1`} tone={hue.b1} />
      <Radial id={`${id}-b2`} tone={hue.b2} />
      <Radial id={`${id}-gw`} tone={hue.glow} />
      <Radial id={`${id}-sh`} tone={SHADOW} />
      <linearGradient id={`${id}-t`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="currentColor" className={HI} />
        <stop offset="1" stopColor="currentColor" className={LO} />
      </linearGradient>
      <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="currentColor" className={hue.a1} />
        <stop offset="1" stopColor="currentColor" className={hue.a2} />
      </linearGradient>
    </defs>
  )
}

/** `url(#…)` of the gradients `TeamGlassDefs` defined under `id`. */
export const teamGlassFills = (id: string) => ({
  accent: `url(#${id}-a)`,
  body: `url(#${id}-t)`,
  sheen: `url(#${id}-w)`,
  glow: `url(#${id}-gw)`,
  blob1: `url(#${id}-b1)`,
  blob2: `url(#${id}-b2)`,
  shadow: `url(#${id}-sh)`,
})

/** A four-point sparkle centred on (x, y) with arm `r`. */
export const sparklePath = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`

/**
 * A Teams glass picture: the drawing in `viewBox` shown at `width`×`height`, its gradients under
 * `id` in `tone`.
 */
export function TeamGlassScene({
  id,
  tone,
  viewBox,
  width,
  height,
  className,
  children,
  ...props
}: ComponentProps<"div"> & {
  id: string
  tone: TeamGlassTone
  viewBox: string
  width: number
  height: number
  children: ReactNode
}) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        width={width}
        height={height}
        viewBox={viewBox}
        fill="none"
        className="block overflow-visible"
      >
        <TeamGlassDefs id={id} tone={tone} />
        {children}
      </svg>
    </SceneRoot>
  )
}
