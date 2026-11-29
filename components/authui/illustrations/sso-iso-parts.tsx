import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 07ef1ba1 · MIT License · https://authui.pro/license

/** Faces of the isometric blocks: a blue tower, grey ground, an orange accent block. */
export type IsoTone = "top" | "l" | "r" | "gt" | "gl" | "gr" | "at" | "al" | "ar"

/** Each face as a fill, light and dark. */
export const ISO_FILL: Record<IsoTone, string> = {
  top: "fill-[#eef1ff] dark:fill-[#3b4470]",
  l: "fill-[#c8d1fb] dark:fill-[#2b3258]",
  r: "fill-[#9fb0f5] dark:fill-[#212746]",
  gt: "fill-[#f3f4f7] dark:fill-[#262a33]",
  gl: "fill-[#dfe2e8] dark:fill-[#1c1f26]",
  gr: "fill-[#cdd1d9] dark:fill-[#15171c]",
  at: "fill-[#ffd9a8] dark:fill-[#b77a3a]",
  al: "fill-[#f4b36c] dark:fill-[#8c5726]",
  ar: "fill-[#e08f3f] dark:fill-[#6e4219]",
}

/** The tower's right face and the accent block's dark side as strokes (dashed outlines, beams). */
export const ISO_STROKE = {
  r: "stroke-[#9fb0f5] dark:stroke-[#212746]",
  ar: "stroke-[#e08f3f] dark:stroke-[#6e4219]",
}

/** Lit windows: white by day, warm yellow at night. */
export const ISO_WIN = "fill-white dark:fill-[#ffd66b]"
/** The blue accent as a fill and as a stroke. */
export const ISO_ACC_FILL = "fill-[#3b5bdb] dark:fill-[#8ea4ff]"
export const ISO_ACC_STROKE = "stroke-[#3b5bdb] dark:stroke-[#8ea4ff]"
/** A muted grey line (dashed footprints). */
export const ISO_MUTE_STROKE = "stroke-[#8a90a0] dark:stroke-[#9aa0ab]"
/** A thin grey cable. */
export const ISO_EDGE2 = "stroke-[#6b7280] dark:stroke-[#9aa0ab]"
/** The warning hue (an hourglass). */
export const ISO_WARN = "stroke-[#b4531a] dark:stroke-[#f0965a]"

/** One face of a block: its tone and a hairline edge. */
export function Face({ tone, className, ...props }: ComponentProps<"polygon"> & { tone: IsoTone }) {
  return (
    <polygon
      strokeWidth="1"
      strokeLinejoin="round"
      className={cn(ISO_FILL[tone], "stroke-[#3c50aa2e] dark:stroke-white/8", className)}
      {...props}
    />
  )
}

/** An isometric scene: the drawing's `viewBox` [x, y, w, h], shown at 1.07× in CSS px. */
export function SsoIsoScene({
  box,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { box: [number, number, number, number]; children: ReactNode }) {
  const [x, y, w, h] = box
  return (
    <SceneRoot className={className} {...props}>
      <svg
        viewBox={`${x} ${y} ${w} ${h}`}
        width={Math.round(w * 1.07)}
        height={Math.round(h * 1.07)}
        fill="none"
        className="block"
      >
        {children}
      </svg>
    </SceneRoot>
  )
}

/** The grey ground slab every block stands on (in the scene's translated frame). */
export function SsoIsoGround() {
  return (
    <>
      <Face tone="gl" points="-74.5,49.0 55.4,124.0 55.4,118.0 -74.5,43.0" />
      <Face tone="gr" points="129.9,81.0 55.4,124.0 55.4,118.0 129.9,75.0" />
      <Face tone="gt" points="0.0,0.0 129.9,75.0 55.4,118.0 -74.5,43.0" />
    </>
  )
}

/**
 * Rows of windows on a tower: the bottom row's polygons on the lit right face and on the dimmer
 * left face, repeated `rows` times 13 units apart upwards.
 */
export function SsoIsoWindows({
  right,
  left,
  rows,
}: {
  right: readonly string[]
  left: readonly string[]
  rows: number
}) {
  return (
    <>
      {Array.from({ length: rows }, (_, i) => (
        <g key={i} transform={`translate(0 ${-13 * i})`}>
          {right.map((points) => (
            <polygon key={points} points={points} className={ISO_WIN} />
          ))}
          {left.map((points) => (
            <polygon key={points} points={points} opacity="0.7" className={ISO_WIN} />
          ))}
        </g>
      ))}
    </>
  )
}

/** A round card badge (r 14) with a 24-grid line icon inside, its stroke class on `className`. */
export function SsoIsoBadge({
  cx,
  cy,
  className,
  children,
}: {
  cx: number
  cy: number
  className: string
  children: ReactNode
}) {
  return (
    <>
      <circle cx={cx} cy={cy} r="14" className="fill-background stroke-border" />
      <g
        transform={`translate(${cx - 9} ${cy - 9}) scale(0.75)`}
        strokeWidth="2.93"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("fill-none", className)}
      >
        {children}
      </g>
    </>
  )
}
