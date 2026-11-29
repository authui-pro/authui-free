import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { DataPencil } from "./data-pencil-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file eb3c6d04 · MIT License · https://authui.pro/license

/** The AI violet as a fill (sparks, the shield tile), light and dark. */
export const AI_TINT_FILL = "fill-[#5a37ee] dark:fill-[#b3a1ff]"

/** A pencil drawing of the AI pictures: graphite grey, 1.4px by default, drawn `scale`× its viewBox. */
export function AiPencil({
  box,
  scale = 1.3,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { box: [number, number, number, number]; scale?: number }) {
  const [x, y, w, h] = box
  return (
    <SceneRoot className={className} {...props}>
      <DataPencil
        width={Math.round(w * scale)}
        height={Math.round(h * scale)}
        viewBox={`${String(x)} ${String(y)} ${String(w)} ${String(h)}`}
        className="block text-[#3b3b3b] dark:text-[#cfcfcf]"
      >
        {children}
      </DataPencil>
    </SceneRoot>
  )
}

/** Isometric faces of the AI pictures: a periwinkle block, a grey slab, an orange key. */
export type AiIsoTone = "face" | "side" | "top" | "slab" | "slabSide" | "or" | "orDark" | "orTop"

/** Each face as a fill, light and dark. */
export const AI_ISO_FILL: Record<AiIsoTone, string> = {
  face: "fill-[#c9d3ff] dark:fill-[#3a4489]",
  side: "fill-[#9fb0f5] dark:fill-[#2c3570]",
  top: "fill-[#eef1ff] dark:fill-[#4f5aa8]",
  slab: "fill-[#f3f4f7] dark:fill-[#262a33]",
  slabSide: "fill-[#dfe2e8] dark:fill-[#1c1f26]",
  or: "fill-[#f4b36c] dark:fill-[#c27a33]",
  orDark: "fill-[#e08f3f] dark:fill-[#9a5a1f]",
  orTop: "fill-[#ffd9a8] dark:fill-[#e0a060]",
}

/** The periwinkle edge line, as a stroke and as a fill (slots, cables). */
export const AI_ISO_LINE = "stroke-[#8ea4ff] dark:stroke-[#6c7bd6]"
export const AI_ISO_LINE_FILL = "fill-[#8ea4ff] dark:fill-[#6c7bd6]"

/** One isometric face: periwinkle faces and the slab get the periwinkle edge, orange ones their own. */
export function AiIsoFace({
  tone,
  className,
  ...props
}: ComponentProps<"polygon"> & { tone: AiIsoTone }) {
  const orange = tone === "or" || tone === "orDark" || tone === "orTop"
  return (
    <polygon
      strokeWidth="1"
      strokeLinejoin="round"
      className={cn(
        AI_ISO_FILL[tone],
        orange ? "stroke-[#e08f3f] dark:stroke-[#9a5a1f]" : AI_ISO_LINE,
        className,
      )}
      {...props}
    />
  )
}

/** An isometric scene: the drawing's `viewBox` [x, y, w, h], shown `scale`× in CSS px. */
export function AiIsoScene({
  box,
  scale = 1.2,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { box: [number, number, number, number]; scale?: number }) {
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
