import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 20893e81 · MIT License · https://authui.pro/license

/** A UI scene drawn in SVG: sheets on theme tokens, one blue accent. */
export const DATA_SCENE = {
  /** The soft drop under a sheet. */
  shadow: "fill-foreground/6",
  /** Skeleton text and cells. */
  skeleton: "fill-muted",
  /** The accent as a fill, a stroke and a tint. */
  accent: "fill-blue-600 dark:fill-blue-500",
  accentLine: "fill-none stroke-blue-600 dark:stroke-blue-400",
  accentSoft: "fill-blue-500/30",
  tint: "fill-blue-500/14",
  /** A switch that is off. */
  off: "fill-input",
  /** A dashed or thin muted line. */
  mutedLine: "stroke-foreground/30",
  /** The foreground as a fill (a solid app mark). */
  ink: "fill-foreground",
  /** A ring in the card colour around a badge. */
  cardLine: "stroke-card",
} as const

/**
 * A sheet: the card colour over the page colour (opaque even on a see-through card), hairline
 * border.
 */
export function DataSheet(props: ComponentProps<"rect">) {
  return (
    <>
      <rect {...props} className="fill-background" />
      <rect {...props} strokeWidth={1} className="fill-card stroke-border" />
    </>
  )
}

/** A scene: an SVG of `width`×`height` CSS px showing `viewBox`. */
export function DataScene({
  width,
  height,
  viewBox,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { width: number; height: number; viewBox: string }) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        width={width}
        height={height}
        viewBox={viewBox}
        fill="none"
        className={cn("block overflow-visible")}
      >
        {children}
      </svg>
    </SceneRoot>
  )
}
