import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 43f79184 · MIT License · https://authui.pro/license

/**
 * The assistant's violet for the AI pictures (agents, connectors, onboarding), light and dark: as
 * an SVG fill and stroke, as text, and its pale tint (tiles, chips, the highlighted row).
 */
export const AI_TINT = {
  fill: "fill-[#5a37ee] dark:fill-[#b3a1ff]",
  stroke: "stroke-[#5a37ee] dark:stroke-[#b3a1ff]",
  text: "text-[#5a37ee] dark:text-[#b3a1ff]",
  soft: "fill-[#f1edff] dark:fill-[#241d3d]",
  bg: "bg-[#f1edff] dark:bg-[#241d3d]",
} as const

/** Success green and the error red as SVG paint. */
export const OK_PAINT = { fill: "fill-green-600 dark:fill-green-400" } as const
export const BAD_PAINT = {
  fill: "fill-red-600 dark:fill-red-400",
  stroke: "stroke-red-700 dark:stroke-red-400",
  soft: "fill-red-500/12 dark:fill-red-500/18",
} as const

/** A four-point glint (the assistant's spark) of radius `r` at `x`, `y`; violet unless `className` paints it. */
export function Glint({
  x,
  y,
  r,
  className,
  ...props
}: Omit<ComponentProps<"path">, "d"> & { x: number; y: number; r: number }) {
  return (
    <path
      d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`}
      className={className ?? AI_TINT.fill}
      {...props}
    />
  )
}

/**
 * An SVG drawing of the set: the drawing's `viewBox` [x, y, w, h] shown at `scale` × in CSS px,
 * in the scene root (decorative, 12px type).
 */
export function AiArtSvg({
  box,
  scale = 1.25,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { box: [number, number, number, number]; scale?: number }) {
  const [x, y, w, h] = box
  return (
    <SceneRoot className={className} {...props}>
      <svg
        viewBox={`${x} ${y} ${w} ${h}`}
        width={Math.round(w * scale)}
        height={Math.round(h * scale)}
        fill="none"
        className="block overflow-visible"
      >
        {children}
      </svg>
    </SceneRoot>
  )
}

/** The page colour under the card's: a theme's card may be see-through (glass themes). */
const UNDER = "fill-background stroke-none"

/** An opaque card-coloured rect (pass the stroke in `className`). */
export function SolidRect({ className, ...props }: ComponentProps<"rect">) {
  return (
    <>
      <rect {...props} className={UNDER} />
      <rect {...props} className={`fill-card ${className ?? ""}`} />
    </>
  )
}

/** An opaque card-coloured circle (a badge's disc; pass the stroke in `className`). */
export function SolidCircle({ className, ...props }: ComponentProps<"circle">) {
  return (
    <>
      <circle {...props} className={UNDER} />
      <circle {...props} className={`fill-card ${className ?? ""}`} />
    </>
  )
}
