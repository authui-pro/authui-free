import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { SceneRoot } from "./scene-parts"
import { INK_BLOB, INK_BLOB_SOFT, INK_UNDER } from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 6eb629e2 · MIT License · https://authui.pro/license

/** The pale paper of an ink envelope flap or a card's back, light and dark. */
export const TEAMS_INK_PAPER = "fill-[#fff1c9] dark:fill-[#2e2918]"

/** Ink lettering on a badge or a record: 12px semibold, foreground. */
export const TEAMS_INK_TEXT = "fill-foreground stroke-none text-xs font-semibold"

const TONES = {
  card: "fill-card",
  paper: TEAMS_INK_PAPER,
  blob: INK_BLOB,
  soft: INK_BLOB_SOFT,
} as const

/** A rounded rectangle as a path. */
export function roundRect(x: number, y: number, w: number, h: number, r: number) {
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
}

/** A circle as a path. */
export function ring(cx: number, cy: number, r: number) {
  return `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`
}

/**
 * An ink scene of the Teams pictures: a `w`×`h` drawing shown `scale` times larger, every child
 * stroked in 2.2px round foreground lines unless it says otherwise.
 */
export function TeamsInkScene({
  w,
  h,
  scale = 1.1,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { w: number; h: number; scale?: number; children: ReactNode }) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width={Math.round(w * scale)}
        height={Math.round(h * scale)}
        fill="none"
        className="block overflow-visible"
      >
        <g
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-foreground"
        >
          {children}
        </g>
      </svg>
    </SceneRoot>
  )
}

/** A flat yellow spot (no outline): the big blob, or its pale twin with `soft`. */
export function TeamsInkSpot({
  soft = false,
  className,
  ...props
}: ComponentProps<"path"> & { soft?: boolean }) {
  return (
    <path className={cn(soft ? INK_BLOB_SOFT : INK_BLOB, "stroke-none", className)} {...props} />
  )
}

/**
 * An outlined plate: an opaque background copy (moved by `shadow` to read as a misregistered print),
 * then the shape in its tone with the ink outline.
 */
export function TeamsInkPlate({
  d,
  tone = "card",
  shadow,
  outline = true,
  transform,
  strokeWidth,
}: {
  d: string
  tone?: keyof typeof TONES
  shadow?: number
  outline?: boolean
  transform?: string
  strokeWidth?: number
}) {
  return (
    <g transform={transform}>
      <path
        d={d}
        transform={shadow ? `translate(${shadow} ${shadow})` : undefined}
        className={cn(INK_UNDER, "stroke-none")}
      />
      <path
        d={d}
        strokeWidth={strokeWidth}
        className={cn(TONES[tone], !outline && "stroke-none")}
      />
    </g>
  )
}
