import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file b9a7be82 · MIT License · https://authui.pro/license

/**
 * Shared colours of the AI agents pictures (beta access, onboarding, connectors, knowledge,
 * schedules): the AI violet, the ok green, a tonal set, an isometric set and the glass gradient.
 * Each is a literal light/`dark:` pair so a drawing reads the same in both themes.
 */

/** The AI violet as a fill, a stroke and a text colour. */
export const AI_FILL = "fill-[#5a37ee] dark:fill-[#b3a1ff]"
export const AI_STROKE = "stroke-[#5a37ee] dark:stroke-[#b3a1ff]"
export const AI_TEXT = "text-[#5a37ee] dark:text-[#b3a1ff]"
/** The AI violet's soft tint (a badge behind a spark). */
export const AI_TINT_FILL = "fill-[#f1edff] dark:fill-[#241d3d]"
export const AI_TINT_BG = "bg-[#f1edff] dark:bg-[#241d3d]"

/** The ok green (a tick, an "On" dot). */
export const OK_FILL = "fill-[#16a34a] dark:fill-[#4ade80]"
export const OK_STROKE = "stroke-[#16a34a] dark:stroke-[#4ade80]"

/** A four-point spark centred on (cx, cy) with radius r. */
export function spark(cx: number, cy: number, r: number): string {
  const x = String(cx)
  const y = String(cy)
  return `M${x} ${String(cy - r)}Q${x} ${y} ${String(cx + r)} ${y}Q${x} ${y} ${x} ${String(cy + r)}Q${x} ${y} ${String(cx - r)} ${y}Q${x} ${y} ${x} ${String(cy - r)}Z`
}

/** Tonal shapes: a lilac blob, pastel accents and their deep "on" colours. */
export const TONAL = {
  blob: "fill-[#eaedff] dark:fill-[#20254a]",
  indigo: "fill-[#c9d1ff] dark:fill-[#5560b0]",
  onIndigo: "fill-[#1f2a6b] dark:fill-[#dfe4ff]",
  pink: "fill-[#ffd6e3] dark:fill-[#a3476b]",
  pinkDeep: "fill-[#f4a9c3] dark:fill-[#c25a84]",
  yellow: "fill-[#ffe3a1] dark:fill-[#8a6c1c]",
  green: "fill-[#c3ebd2] dark:fill-[#2f7a50]",
  surface: "fill-white dark:fill-[#dfe4ff]",
  surfaceStroke: "stroke-white dark:stroke-[#dfe4ff]",
} as const

/** Faces of the isometric blocks: grey ground, a blue tower, an orange accent block. */
export type AiIsoTone = "gt" | "gl" | "gr" | "pt" | "pl" | "pr" | "at" | "al" | "ar"

export const AI_ISO: Record<AiIsoTone, string> = {
  gt: "fill-[#f3f4f7] dark:fill-[#343844]",
  gl: "fill-[#dfe2e8] dark:fill-[#2b2f38]",
  gr: "fill-[#cdd1d9] dark:fill-[#23262e]",
  pt: "fill-[#eef1ff] dark:fill-[#3b4470]",
  pl: "fill-[#c8d1fb] dark:fill-[#2b3258]",
  pr: "fill-[#9fb0f5] dark:fill-[#232a4c]",
  at: "fill-[#ffd9a8] dark:fill-[#b77a3a]",
  al: "fill-[#f4b36c] dark:fill-[#8c5726]",
  ar: "fill-[#e08f3f] dark:fill-[#6e4219]",
}

/** The accent block's dark side as a stroke (a cable, a link). */
export const AI_ISO_CABLE = "stroke-[#e08f3f] dark:stroke-[#6e4219]"
/** White sheets lying on the iso blocks (pages in a drawer). */
export const AI_ISO_PAPER = "fill-white dark:fill-[#6a74b0]"
/** The hairline edge of every iso face. */
export const AI_ISO_EDGE = "stroke-[#5060aa]/25 dark:stroke-[#bec8f5]/42"

/** One isometric face: its tone and a hairline edge. */
export function AiFace({
  tone,
  className,
  ...props
}: ComponentProps<"polygon"> & { tone: AiIsoTone }) {
  return (
    <polygon
      strokeWidth="1"
      strokeLinejoin="round"
      className={cn(AI_ISO[tone], AI_ISO_EDGE, className)}
      {...props}
    />
  )
}

/** The glass gradient: blue to the AI violet, top left to bottom right. */
const GLASS_A = "text-[#4f7cff] dark:text-[#5b7fff]"
const GLASS_B = "text-[#5a37ee] dark:text-[#b3a1ff]"
export const AI_GLASS_A_FILL = "fill-[#4f7cff] dark:fill-[#5b7fff]"
export const AI_GLASS_B_FILL = "fill-[#5a37ee] dark:fill-[#b3a1ff]"

/**
 * The gradients of an AI glass picture, under `id`: `-g` the hero gradient, `-s` a white sheen
 * from the top, `-r` a soft violet halo (radial).
 */
export function AiGlassDefs({ id, sheenTo = 0.55 }: { id: string; sheenTo?: number }) {
  return (
    <defs>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="currentColor" className={GLASS_A} />
        <stop offset="1" stopColor="currentColor" className={GLASS_B} />
      </linearGradient>
      <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
        <stop offset={sheenTo} stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${id}-r`}>
        <stop offset="0" stopColor="currentColor" stopOpacity="0.28" className={GLASS_B} />
        <stop offset="1" stopColor="currentColor" stopOpacity="0" className={GLASS_B} />
      </radialGradient>
    </defs>
  )
}

/**
 * A drawing of the AI agents set: its `viewBox` [x, y, w, h] shown at 1.4× in CSS px, round caps
 * and joins for its strokes.
 */
export function AiScene({
  box,
  className,
  svgClassName,
  children,
  ...props
}: ComponentProps<"div"> & {
  box: readonly [number, number, number, number]
  svgClassName?: string
  children: ReactNode
}) {
  const [x, y, w, h] = box
  return (
    <SceneRoot className={className} {...props}>
      <svg
        viewBox={`${x} ${y} ${w} ${h}`}
        width={Math.round(w * 1.4)}
        height={Math.round(h * 1.4)}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("block", svgClassName)}
      >
        {children}
      </svg>
    </SceneRoot>
  )
}
