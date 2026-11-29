import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 73bc1b27 · MIT License · https://authui.pro/license

/**
 * Colours of the AI usage pictures (quota, spend limit, Team plan): the AI violet, success green,
 * warning amber and the tonal pastels, each a light / `dark:` pair. Neutrals stay on the theme's
 * tokens (card, muted, border, foreground).
 */
export const AIU = {
  tint: "fill-[#5a37ee] dark:fill-[#b3a1ff]",
  tintStroke: "stroke-[#5a37ee] dark:stroke-[#b3a1ff]",
  tintBg: "fill-[#f1edff] dark:fill-[#241d3d]",
  ok: "fill-green-600 dark:fill-green-400",
  okStroke: "stroke-green-600 dark:stroke-green-400",
  okText: "fill-green-800 dark:fill-green-400",
  okBg: "fill-green-600/12 dark:fill-green-500/16",
  warn: "fill-amber-600 dark:fill-amber-400",
  warnStroke: "stroke-amber-800 dark:stroke-amber-400",
  warnBg: "fill-amber-500/16 dark:fill-amber-500/18",
  /** A card in a scene: the card colour and a hairline (draw it with `Surface`). */
  card: "fill-card stroke-border",
  /** A card behind: the muted fill and a hairline. */
  back: "fill-muted stroke-border",
  line: "fill-border",
  /** A white line icon on the violet tile. */
  glyph: "fill-none stroke-white",
} as const

/** The tonal pastels: a lilac blob, indigo, pink, green and yellow with their ink colours. */
export const TONAL = {
  blob: "fill-[#eaedff] dark:fill-[#20254a]",
  pink: "fill-[#ffd6e3] dark:fill-[#6a2c44]",
  indigo: "fill-[#c9d1ff] dark:fill-[#3a4489]",
  onIndigo: "fill-[#1f2a6b] dark:fill-[#dfe4ff]",
  green: "fill-[#c3ebd2] dark:fill-[#23573a]",
  onGreen: "stroke-[#0f5132] dark:stroke-[#c3ebd2]",
  yellow: "fill-[#ffe3a1] dark:fill-[#5c4813]",
  onYellow: "fill-[#5a4300] dark:fill-[#ffe3a1]",
} as const

/** The violet tonal set of the spend-limit pictures. */
export const SPEND = {
  blob: "fill-[#e7e0ff] dark:fill-[#352c60]",
  ink: "fill-[#4b2fc9] dark:fill-[#c4b5ff]",
  shine: "fill-[#7b61f0] dark:fill-[#6b55d6]",
  cap: "fill-[#e8863a] dark:fill-[#f0a35e]",
  dot1: "fill-[#ddd3ff] dark:fill-[#463a78]",
  dot3: "fill-[#fbd9b0] dark:fill-[#a87a3c]",
} as const

/** A picture of the set: an svg of the given size inside the scene root. */
export function AiUsageArtSvg({
  width,
  height,
  viewBox,
  className,
  children,
  ...props
}: ComponentProps<"div"> & {
  width: number
  height: number
  viewBox: string
  children: ReactNode
}) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        width={width}
        height={height}
        viewBox={viewBox}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="block overflow-visible"
      >
        {children}
      </svg>
    </SceneRoot>
  )
}

/**
 * A card-coloured rect laid over the page colour, so it stays opaque where a theme's card is
 * see-through (glass themes); `shadow` adds the scene's soft drop shadow.
 */
export function Surface({
  shadow,
  className,
  ...props
}: ComponentProps<"rect"> & { shadow?: "sm" | "md" }) {
  return (
    <>
      <rect
        {...props}
        className={cn(
          "fill-background",
          shadow === "md" && "drop-shadow-[0_6px_12px_rgb(0_0_0/0.08)]",
          shadow === "sm" && "drop-shadow-[0_4px_8px_rgb(0_0_0/0.08)]",
        )}
      />
      <rect {...props} className={className} />
    </>
  )
}

/** Faces of the isometric pictures: lilac blocks, a grey slab, an orange plate. */
const ISO = {
  t: "fill-[#e8ebfd] dark:fill-[#5b64b0]",
  l: "fill-[#c3cbf8] dark:fill-[#4a5296]",
  r: "fill-[#a6b2f3] dark:fill-[#3b437e]",
  st: "fill-[#f3f4f7] dark:fill-[#2e323b]",
  sl: "fill-[#dfe2e8] dark:fill-[#23262d]",
  sr: "fill-[#d2d6de] dark:fill-[#1c1e24]",
  ot: "fill-[#f7c58f] dark:fill-[#e2a564]",
  ol: "fill-[#ee9d4f] dark:fill-[#b87334]",
  or: "fill-[#dc8636] dark:fill-[#955a26]",
} as const

/** The hairline edge of every face. */
export const ISO_EDGE = "stroke-[#aab4ea] dark:stroke-[#6f79c2]"
/** The orange plate's dark side as a stroke (a needle, a tick). */
export const ISO_ORANGE = "stroke-[#dc8636] dark:stroke-[#955a26]"

/** One isometric face. Orange faces get an orange edge. */
export function IsoFace({
  tone,
  className,
  ...props
}: ComponentProps<"polygon"> & { tone: keyof typeof ISO }) {
  return (
    <polygon
      strokeWidth="0.8"
      className={cn(ISO[tone], tone.startsWith("o") ? ISO_ORANGE : ISO_EDGE, className)}
      {...props}
    />
  )
}
