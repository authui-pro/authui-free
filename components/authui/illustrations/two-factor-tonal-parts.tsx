import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 69b97f92 · MIT License · https://authui.pro/license

/** Tonal shapes: flat containers in soft tones on an organic blob, each tone with its ink. */
export const TONAL = {
  blob: "fill-[#eaedff] dark:fill-[#20254a]",
  indigo: "fill-[#c9d1ff] dark:fill-[#3a4489]",
  onIndigo: "fill-[#1f2a6b] dark:fill-[#dfe4ff]",
  onIndigoLine: "fill-none stroke-[#1f2a6b] dark:stroke-[#dfe4ff]",
  surface: "fill-white dark:fill-[#2d3363]",
  pink: "fill-[#ffd6e3] dark:fill-[#6a2c44]",
  pinkDeep: "fill-[#f4a9c3] dark:fill-[#8e3d5d]",
  green: "fill-[#c3ebd2] dark:fill-[#23573a]",
  onGreenLine: "fill-none stroke-[#0f5132] dark:stroke-[#c3ebd2]",
  yellow: "fill-[#ffe3a1] dark:fill-[#5c4813]",
  onYellow: "fill-[#5a4300] dark:fill-[#ffe3a1]",
  onYellowLine: "fill-none stroke-[#5a4300] dark:stroke-[#ffe3a1]",
} as const

/** A four-point sparkle with its top point at (x, y), 18 wide and tall. */
export const sparkle = (x: number, y: number) => `M${x} ${y} l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z`

/** A tonal picture: one 240×150 SVG drawn 1:1 on the organic blob. */
export function TonalScene({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg width="240" height="150" viewBox="0 0 240 150" className="block overflow-visible">
        <path
          d="M120 6 C150 6 158 20 176 30 C196 41 196 60 190 78 C184 98 196 116 178 132 C160 148 138 140 120 144 C102 148 80 148 64 132 C48 116 54 98 50 78 C46 58 46 40 66 28 C84 18 90 6 120 6 Z"
          className={TONAL.blob}
        />
        {children}
      </svg>
    </SceneRoot>
  )
}
