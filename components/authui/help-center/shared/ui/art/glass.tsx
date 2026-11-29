import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file d11d053d · MIT License · https://authui.pro/license

/** Glass on theme tokens: the accent is your `primary`, the glass is background over muted. */
export const GL = {
  rim: "fill-none stroke-foreground/12 dark:stroke-foreground/16",
  rimOn: "stroke-foreground/12 dark:stroke-foreground/16",
  bar: "fill-foreground/12 dark:fill-foreground/16",
  dash: "fill-none stroke-foreground/15 dark:stroke-foreground/20",
  guide: "fill-none stroke-muted-foreground/45",
  well: "fill-muted stroke-foreground/12 dark:stroke-foreground/16",
  spark: "fill-primary",
  glyph: "fill-none stroke-primary-foreground",
  glyphFill: "fill-primary-foreground",
  edge: "fill-none stroke-white/55 dark:stroke-white/30",
  accentLine: "fill-none stroke-primary",
} as const

export const STOP = {
  b1: "text-primary/20 dark:text-primary/25",
  b2: "text-primary/12 dark:text-primary/15",
  shadow: "text-foreground/20 dark:text-black/60",
  hi: "text-background dark:text-foreground/25",
  lo: "text-muted dark:text-foreground/8",
  a1: "text-primary/55 dark:text-primary/80",
  a2: "text-primary/80 dark:text-primary",
  sheen: "text-white/55 dark:text-white/15",
  ok1: "text-emerald-400 dark:text-emerald-500",
  ok2: "text-emerald-600 dark:text-emerald-700",
  warn1: "text-amber-300 dark:text-amber-400",
  warn2: "text-amber-500 dark:text-amber-600",
} as const

export function Radial({ id, tone, opacity = 1 }: { id: string; tone: string; opacity?: number }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor="currentColor" stopOpacity={opacity} className={tone} />
      <stop offset="1" stopColor="currentColor" stopOpacity="0" className={tone} />
    </radialGradient>
  )
}

export function Linear({
  id,
  from,
  to,
  x2 = 0,
}: {
  id: string
  from: string
  to: string
  x2?: number
}) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2="1">
      <stop offset="0" stopColor="currentColor" className={from} />
      <stop offset="1" stopColor="currentColor" className={to} />
    </linearGradient>
  )
}

/**
 * The gradients every picture shares, under `id`: `-b1`/`-b2` blobs, `-sh` shadow, `-t` glass
 * body, `-a` accent body, `-w` sheen. `children` adds more.
 */
export function GlassDefs({ id, children }: { id: string; children?: ReactNode }) {
  return (
    <defs>
      <Radial id={`${id}-b1`} tone={STOP.b1} />
      <Radial id={`${id}-b2`} tone={STOP.b2} />
      <Radial id={`${id}-sh`} tone={STOP.shadow} />
      <Linear id={`${id}-t`} from={STOP.hi} to={STOP.lo} />
      <Linear id={`${id}-a`} from={STOP.a1} to={STOP.a2} x2={0.4} />
      <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0" stopColor="currentColor" className={STOP.sheen} />
        <stop offset="0.55" stopColor="currentColor" stopOpacity="0" className={STOP.sheen} />
      </linearGradient>
      {children}
    </defs>
  )
}

const SPARK = "M0 -8q1.6 6 7.6 7.6-6 1.6-7.6 7.6-1.6-6-7.6-7.6 6-1.6 7.6-7.6z"

export function Spark({ at, scale = 1, opacity }: { at: string; scale?: number; opacity: number }) {
  return (
    <path
      d={SPARK}
      transform={`translate(${at}) scale(${scale})`}
      opacity={opacity}
      className={GL.spark}
    />
  )
}

export function Art({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 260 180"
      fill="none"
      aria-hidden="true"
      className={cn("block h-auto w-full", className)}
    >
      {children}
    </svg>
  )
}

const TICKET =
  "M68 48 H180 a10 10 0 0 1 10 10 V74 a12 12 0 0 0 0 24 V114 a10 10 0 0 1 -10 10 H68 a10 10 0 0 1 -10 -10 V98 a12 12 0 0 0 0 -24 V58 a10 10 0 0 1 10 -10 Z"

export function Ticket({ id }: { id: string }) {
  return (
    <g transform="rotate(-6 124 86)">
      <path d={TICKET} fill={`url(#${id}-t)`} className={GL.rimOn} />
      <path d="M154 56 V116" strokeWidth="1.5" strokeDasharray="4 4" className={GL.dash} />
      <rect x="74" y="70" width="56" height="8" rx="4" className={GL.bar} />
      <rect x="74" y="86" width="36" height="8" rx="4" className={GL.bar} />
    </g>
  )
}
