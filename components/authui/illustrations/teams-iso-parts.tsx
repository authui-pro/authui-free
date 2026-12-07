import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { SceneRoot } from "./scene-parts"
import { ISO_ACC_STROKE, ISO_FILL, type IsoTone } from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file 7f4f817b · MIT License · https://authui.pro/license

/** The hairline edge every face carries, light and dark. */
export const TEAMS_ISO_EDGE = "stroke-[#3c50aa2e] dark:stroke-white/8"

/** A muted grey block, a step above the grey ground in both themes (what is being moved away). */
const MUTED_FILL = {
  mt: "fill-[#f1f2f5] dark:fill-[#3a3d46]",
  ml: "fill-[#dcdee5] dark:fill-[#30333b]",
  mr: "fill-[#c9ccd5] dark:fill-[#292b32]",
}

/** The tones of a face: the iso palette plus the muted grey block. */
export type TeamsIsoTone = IsoTone | keyof typeof MUTED_FILL

/** The fill class of a tone. */
export function teamsIsoFill(tone: TeamsIsoTone) {
  return tone === "mt" || tone === "ml" || tone === "mr" ? MUTED_FILL[tone] : ISO_FILL[tone]
}

/** One face of a block: its tone and a hairline edge. */
export function TeamsFace({
  tone,
  className,
  ...props
}: ComponentProps<"polygon"> & { tone: TeamsIsoTone }) {
  return (
    <polygon
      strokeWidth="1"
      strokeLinejoin="round"
      className={cn(teamsIsoFill(tone), TEAMS_ISO_EDGE, className)}
      {...props}
    />
  )
}

/** An isometric scene: the drawing's `viewBox` [x, y, w, h], shown at `scale` × in CSS px. */
export function TeamsIsoScene({
  box,
  scale = 1.07,
  className,
  children,
  ...props
}: ComponentProps<"div"> & {
  box: [number, number, number, number]
  scale?: number
  children: ReactNode
}) {
  const [x, y, w, h] = box
  return (
    <SceneRoot className={className} {...props}>
      <svg
        viewBox={`${String(x)} ${String(y)} ${String(w)} ${String(h)}`}
        width={Math.round(w * scale)}
        height={Math.round(h * scale)}
        fill="none"
        className="block"
      >
        {children}
      </svg>
    </SceneRoot>
  )
}

/**
 * A round card badge with a 24-grid line icon centred inside (drawn at `glyph` × scale, 2 units
 * stroke on the scene), blue unless `className` gives another stroke.
 */
export function TeamsIsoBadge({
  cx,
  cy,
  r,
  glyph = 0.75,
  className = ISO_ACC_STROKE,
  children,
}: {
  cx: number
  cy: number
  r: number
  glyph?: number
  className?: string
  children: ReactNode
}) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} className="fill-background" />
      <circle cx={cx} cy={cy} r={r} strokeWidth="1.25" className="fill-card stroke-border" />
      <g
        transform={`translate(${String(cx - 12 * glyph)} ${String(cy - 12 * glyph)}) scale(${String(glyph)})`}
        strokeWidth={2 / glyph}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("fill-none", className)}
      >
        {children}
      </g>
    </>
  )
}

/** A little person standing on the plane: a round body and a head, blue or orange. */
export function TeamsIsoPerson({ x, y, accent }: { x: number; y: number; accent?: boolean }) {
  const [top, left, right] = accent ? (["at", "al", "ar"] as const) : (["top", "l", "r"] as const)
  const face = (tone: IsoTone) => cn(ISO_FILL[tone], TEAMS_ISO_EDGE)
  return (
    <g strokeWidth="1" strokeLinejoin="round">
      <path
        d={`M${String(x - 4.2)} ${String(y)} V${String(y + 10)} A4.2 2.1 0 0 0 ${String(x)} ${String(y + 12.1)} V${String(y + 2.1)} Z`}
        className={face(left)}
      />
      <path
        d={`M${String(x)} ${String(y + 2.1)} V${String(y + 12.1)} A4.2 2.1 0 0 0 ${String(x + 4.2)} ${String(y + 10)} V${String(y)} Z`}
        className={face(right)}
      />
      <ellipse cx={x} cy={y} rx="4.2" ry="2.1" className={face(top)} />
      <circle cx={x} cy={y - 4.6} r="3.8" className={face(top)} />
    </g>
  )
}
