import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 85e36096 · MIT License · https://authui.pro/license

/** A picture of the assistant blocks: an SVG of `width`×`height` CSS px showing `box`. */
export function AssistantArtScene({
  box,
  width,
  height,
  className,
  children,
  ...props
}: ComponentProps<"div"> & {
  box: [number, number, number, number]
  width: number
  height: number
}) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        width={width}
        height={height}
        viewBox={box.map(String).join(" ")}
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

/** The violet tonal palette: a pale blob, the deep mark on it, a peach and a mint dot. */
export const AI_TONAL = {
  bg: "fill-[#e6e0ff] dark:fill-[#2e2758]",
  bgLine: "stroke-[#e6e0ff] dark:stroke-[#2e2758]",
  fg: "fill-[#4b33c4] dark:fill-[#c9bcff]",
  fgLine: "stroke-[#4b33c4] dark:stroke-[#c9bcff]",
  peach: "fill-[#ffd9a8] dark:fill-[#8a6230]",
  mint: "fill-[#c8f0dc] dark:fill-[#2f7a58]",
} as const

/** A tonal picture: the 200×128 drawing at its own size. */
export function AiTonalScene({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <AssistantArtScene
      box={[0, 0, 200, 128]}
      width={200}
      height={128}
      className={className}
      {...props}
    >
      {children}
    </AssistantArtScene>
  )
}

/** Sheets of the sharing pictures: a white sheet, grey skeletons, one blue tile, a green check. */
export const AI_SHEET = {
  sheet: "fill-white dark:fill-[#262a31]",
  sheetLine: "stroke-white dark:stroke-[#262a31]",
  tile: "fill-[#f4f5f7] dark:fill-[#30343c]",
  line: "fill-[#d3d6dd] dark:fill-[#454a55]",
  edge: "stroke-[#d3d6dd] dark:stroke-[#454a55]",
  accent: "fill-[#3d6df2] dark:fill-[#6f93ff]",
  accentSoft: "fill-[#e8eefe] dark:fill-[#1d2741]",
  ok: "fill-[#16a34a] dark:fill-[#4ade80]",
} as const

/** A sheet with a header band: the sheet, its hairline edge and the tinted top. */
export function AiSheet({
  x,
  y,
  width,
  height,
  band = 20,
  rx = 12,
}: {
  x: number
  y: number
  width: number
  height: number
  band?: number
  rx?: number
}) {
  return (
    <>
      <rect x={x} y={y} width={width} height={height} rx={rx} className="fill-background" />
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={rx}
        strokeWidth={1}
        className={cn(AI_SHEET.sheet, AI_SHEET.edge)}
      />
      <rect
        x={x + 0.5}
        y={y + 0.5}
        width={width - 1}
        height={band}
        rx={rx - 0.5}
        className={AI_SHEET.tile}
      />
    </>
  )
}

/** A rounded skeleton bar. */
export function AiBar({
  x,
  y,
  width,
  height = 6,
  className,
}: {
  x: number
  y: number
  width: number
  height?: number
  className?: string
}) {
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={height / 2}
      className={className ?? AI_SHEET.line}
    />
  )
}

/** The green check badge with a sheet-coloured ring. */
export function AiOkBadge({ cx, cy }: { cx: number; cy: number }) {
  return (
    <>
      <circle
        cx={cx}
        cy={cy}
        r={11}
        strokeWidth={3}
        className={cn(AI_SHEET.ok, AI_SHEET.sheetLine)}
      />
      <path
        d={`M${String(cx - 4.5)} ${String(cy)}l3 3 6-6`}
        stroke="#fff"
        strokeWidth={2.2}
        className="dark:stroke-[#0b2a17]"
      />
    </>
  )
}
