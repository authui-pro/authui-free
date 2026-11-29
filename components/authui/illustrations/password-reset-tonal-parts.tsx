import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 5d1aee11 · MIT License · https://authui.pro/license

/** Tonal shapes: five tones, each a soft container colour and a deep "on" colour. */
export type Tone = 1 | 2 | 3 | 4 | 5

/** The soft container colour of a tone, as a fill. */
export const TONE_FILL: Record<Tone, string> = {
  1: "fill-[#ebe0ff] dark:fill-[#3a2f5a]",
  2: "fill-[#ffd9e4] dark:fill-[#5a2a40]",
  3: "fill-[#c9f0d6] dark:fill-[#1d4a2f]",
  4: "fill-[#ffdad6] dark:fill-[#5c201c]",
  5: "fill-[#ffe3b8] dark:fill-[#543610]",
}

/** The deep colour of a tone, as a fill. */
export const ON_FILL: Record<Tone, string> = {
  1: "fill-[#4f378b] dark:fill-[#d9c8ff]",
  2: "fill-[#8c2d55] dark:fill-[#ffc4d8]",
  3: "fill-[#17663a] dark:fill-[#aeeac4]",
  4: "fill-[#b3261e] dark:fill-[#ffb4ab]",
  5: "fill-[#8a4b00] dark:fill-[#ffd393]",
}

/** The deep colour of a tone, as a stroke. */
export const ON_STROKE: Record<Tone, string> = {
  1: "stroke-[#4f378b] dark:stroke-[#d9c8ff]",
  2: "stroke-[#8c2d55] dark:stroke-[#ffc4d8]",
  3: "stroke-[#17663a] dark:stroke-[#aeeac4]",
  4: "stroke-[#b3261e] dark:stroke-[#ffb4ab]",
  5: "stroke-[#8a4b00] dark:stroke-[#ffd393]",
}

/** The soft colour of a tone, as a stroke (a mark cut into a deep shape). */
export const TONE_STROKE: Record<Tone, string> = {
  1: "stroke-[#ebe0ff] dark:stroke-[#3a2f5a]",
  2: "stroke-[#ffd9e4] dark:stroke-[#5a2a40]",
  3: "stroke-[#c9f0d6] dark:stroke-[#1d4a2f]",
  4: "stroke-[#ffdad6] dark:stroke-[#5c201c]",
  5: "stroke-[#ffe3b8] dark:stroke-[#543610]",
}

/** The surface tone: a sheet over the shapes. */
export const SURFACE_FILL = "fill-white dark:fill-[#26222f]"

/** The surface tone as a stroke. */
export const SURFACE_STROKE = "stroke-white dark:stroke-[#26222f]"

/** The scalloped badge behind the hero of a 320×150 scene. */
export const SCALLOP =
  "M160 15A23.6 23.6 0 0 1 198.6 29A23.6 23.6 0 0 1 219.1 64.6A23.6 23.6 0 0 1 212 105A23.6 23.6 0 0 1 180.5 131.4A23.6 23.6 0 0 1 139.5 131.4A23.6 23.6 0 0 1 108 105A23.6 23.6 0 0 1 100.9 64.6A23.6 23.6 0 0 1 121.4 29A23.6 23.6 0 0 1 160 15Z"

/** A four-point sparkle at the top right of a 320×150 scene. */
export const SPARKLE = "M232 22q2 9 11 11-9 2-11 11-2-9-11-11 9-2 11-11z"

/** A tonal scene: an SVG drawn 1:1 with round caps for its strokes. */
export function TonalScene({
  width = 320,
  height = 150,
  viewBox,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { width?: number; height?: number; viewBox?: string }) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        width={width}
        height={height}
        viewBox={viewBox ?? `0 0 ${width} ${height}`}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="block"
      >
        {children}
      </svg>
    </SceneRoot>
  )
}
