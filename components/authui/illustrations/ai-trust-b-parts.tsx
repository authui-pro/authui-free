import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 458d0155 · MIT License · https://authui.pro/license

/**
 * Shared parts of the AI trust pictures (audit log, safety, disclosure, consent): the isometric
 * log-stack palette and the tonal palette, light and dark.
 */

/** Faces of the log-stack isometrics: grey ground, periwinkle pages, an orange box. */
export type LogTone = "gt" | "gl" | "gr" | "pt" | "pl" | "pr" | "at" | "al" | "ar"

/** Each face as a fill, light and dark. */
export const LOG_FILL: Record<LogTone, string> = {
  gt: "fill-[#f3f4f7] dark:fill-[#3a3d48]",
  gl: "fill-[#dfe2e8] dark:fill-[#30333c]",
  gr: "fill-[#cdd1d9] dark:fill-[#272a31]",
  pt: "fill-[#eef1ff] dark:fill-[#3b4470]",
  pl: "fill-[#c8d1fb] dark:fill-[#2b3258]",
  pr: "fill-[#9fb0f5] dark:fill-[#232a4c]",
  at: "fill-[#ffd9a8] dark:fill-[#b77a3a]",
  al: "fill-[#f4b36c] dark:fill-[#8c5726]",
  ar: "fill-[#e08f3f] dark:fill-[#6e4219]",
}

/** The orange box's dark side as a stroke (written lines on a page). */
export const LOG_LINE = "stroke-[#e08f3f] dark:stroke-[#6e4219]"

/** One face: its tone and a hairline edge. */
export function LogFace({
  tone,
  className,
  ...props
}: ComponentProps<"polygon"> & { tone: LogTone }) {
  return (
    <polygon
      strokeWidth="0.8"
      strokeLinejoin="round"
      className={cn(LOG_FILL[tone], "stroke-[#5060aa]/25 dark:stroke-[#96a5e6]/22", className)}
      {...props}
    />
  )
}

/** A white mark on the orange box (a check, a minus, a "!"). */
export function LogMark(props: ComponentProps<"path">) {
  return (
    <path
      fill="none"
      stroke="#fff"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    />
  )
}

/** An isometric log picture: the drawing's `viewBox` [x, y, w, h], shown at `scale` (1.25×). */
export function LogIsoScene({
  box,
  scale = 1.25,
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

/** Tonal shapes on a lilac blob: soft containers and their deep "on" colours. */
export const TRUST_TONAL = {
  blob: "fill-[#eaedff] dark:fill-[#262c58]",
  pink: "fill-[#ffd6e3] dark:fill-[#9b4a69]",
  green: "fill-[#c3ebd2] dark:fill-[#23573a]",
  onGreenLine: "fill-none stroke-[#0f5132] dark:stroke-[#c3ebd2]",
  yellow: "fill-[#ffe3a1] dark:fill-[#5c4813]",
  onYellow: "fill-[#5a4300] dark:fill-[#ffe3a1]",
} as const

/** A four-point sparkle with its top point at (x, y), 18 wide and tall. */
export const trustSparkle = (x: number, y: number) =>
  `M${String(x)} ${String(y)} l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z`

/** A UI-fragment tray: a soft panel holding stacked rows. */
export const TRAY =
  "bg-muted/60 ring-border grid w-[224px] gap-2 rounded-xl p-3 text-left ring-1 shadow-[0_8px_20px_-12px_rgb(0_0_0/0.25)]"
/** One row of the tray: an opaque card with an icon and a label. */
export const TRAY_ROW =
  "[background:linear-gradient(var(--card),var(--card)),var(--background)] ring-border flex h-[30px] items-center gap-2 rounded-lg px-2.5 text-xs ring-1 [&_svg]:size-3.5 [&_svg]:text-muted-foreground"
/** A row's icon in the success green. */
export const TRAY_OK = "[&_svg]:text-emerald-700 dark:[&_svg]:text-emerald-400"
