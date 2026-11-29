import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file cdad7990 · MIT License · https://authui.pro/license

/** The assistant's violet (the AI Elements tint), light and dark. */
export const AI_TINT = "fill-[#5a37ee] dark:fill-[#b3a1ff]"
export const AI_TINT_LINE = "stroke-[#5a37ee] dark:stroke-[#b3a1ff]"

/** A four-point sparkle centred on (cx, cy) with arm `r`. */
export function sparkle(cx: number, cy: number, r: number): string {
  const [x, y] = [String(cx), String(cy)]
  return `M${x} ${String(cy - r)}Q${x} ${y} ${String(cx + r)} ${y}Q${x} ${y} ${x} ${String(cy + r)}Q${x} ${y} ${String(cx - r)} ${y}Q${x} ${y} ${x} ${String(cy - r)}Z`
}

/** The lucide sparkles path (24×24), the mark of the assistant. */
export const AI_SPARK_PATH =
  "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"

/** Indigo tonal palette of the token meter pictures (soft container + deep "on" colours). */
export const METER_TONE = {
  blob: "fill-[#eaedff] dark:fill-[#20254a]",
  indigo: "fill-[#c9d1ff] dark:fill-[#3a4489]",
  onIndigo: "fill-[#1f2a6b] dark:fill-[#dfe4ff]",
  pink: "fill-[#ffd6e3] dark:fill-[#6a2c44]",
  pinkCell: "fill-[#f4a9c3] dark:fill-[#ff8fb0]",
  green: "fill-[#c3ebd2] dark:fill-[#23573a]",
  onGreen: "fill-[#0f5132] dark:fill-[#c3ebd2]",
  onGreenLine: "stroke-[#0f5132] dark:stroke-[#c3ebd2]",
  yellow: "fill-[#ffe3a1] dark:fill-[#5c4813]",
  onYellow: "fill-[#5a4300] dark:fill-[#ffe3a1]",
} as const

/** The soft blob every token meter picture sits on, with a pink dot and a yellow sparkle. */
export function MeterBackdrop({ dot = 7 }: { dot?: number }) {
  return (
    <>
      <path
        d="M44 24C60 4 132 2 158 20 184 38 182 86 156 100 128 114 64 114 40 96 18 80 28 46 44 24Z"
        className={METER_TONE.blob}
      />
      <circle cx="38" cy="30" r={dot} className={METER_TONE.pink} />
      <path d={sparkle(166, 26, 9)} className={METER_TONE.yellow} />
    </>
  )
}

/** Green tonal palette of the quota pictures (upgrade, step up). */
export const QUOTA_TONE = {
  blob: "fill-[#dcf5e6] dark:fill-[#173726]",
  blobLine: "stroke-[#dcf5e6] dark:stroke-[#173726]",
  deep: "fill-[#146c3c] dark:fill-[#7ee2a8]",
  deepLine: "stroke-[#146c3c] dark:stroke-[#7ee2a8]",
  mint: "fill-[#b8e8cb] dark:fill-[#24563b]",
  peach: "fill-[#fbd9b0] dark:fill-[#a87a3c]",
} as const

/** The cloud the quota and member tonal pictures sit on (200×128). */
export const TONAL_CLOUD =
  "M100 8C124 2 146 16 150 34 170 40 176 62 166 78 172 98 156 118 134 116 122 128 96 128 84 118 62 124 42 110 42 90 26 78 30 50 48 42 52 22 76 10 100 8Z"

/** A tonal picture: a 200×128 drawing (or `viewBox`) shown at 250×160 with round caps. */
export function AiTonalScene({
  viewBox = "0 0 200 128",
  className,
  children,
  ...props
}: ComponentProps<"div"> & { viewBox?: string }) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        viewBox={viewBox}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="block h-[160px] w-[250px] overflow-visible"
      >
        {children}
      </svg>
    </SceneRoot>
  )
}

/** An ink picture: a 200×128 drawing (or `viewBox`) shown at 260×166. */
export function AiInkScene({
  viewBox = "0 0 200 128",
  className,
  children,
  ...props
}: ComponentProps<"div"> & { viewBox?: string }) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        viewBox={viewBox}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="block h-[166px] w-[260px] overflow-visible"
      >
        {children}
      </svg>
    </SceneRoot>
  )
}

/** Glass colours of the credits pictures: blue (`a`) → the assistant's violet (`b`). */
const CREDIT_STOP = {
  a: "text-[#4f7cff] dark:text-[#5b7fff]",
  b: "text-[#5a37ee] dark:text-[#b3a1ff]",
}

/** Fills of the credits glass pictures. */
export const CREDIT_GLASS = {
  a: "fill-[#4f7cff] dark:fill-[#5b7fff]",
  aLine: "stroke-[#4f7cff] dark:stroke-[#5b7fff]",
  b: AI_TINT,
  chip: "fill-white/75 stroke-[#14161a]/8 dark:fill-[#282c36]/80 dark:stroke-white/10",
  side: "fill-[#e4e5e8] stroke-foreground/18 dark:fill-[#2b2d32] dark:stroke-white/16",
} as const

/** The credits glass gradients under `id`: `-g` blue → violet, `-glow` a soft violet halo. */
export function CreditGlassDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="currentColor" className={CREDIT_STOP.a} />
        <stop offset="1" stopColor="currentColor" className={CREDIT_STOP.b} />
      </linearGradient>
      <radialGradient id={`${id}-glow`}>
        <stop offset="0" stopColor="currentColor" stopOpacity="0.35" className={CREDIT_STOP.b} />
        <stop offset="1" stopColor="currentColor" stopOpacity="0" className={CREDIT_STOP.b} />
      </radialGradient>
    </defs>
  )
}
