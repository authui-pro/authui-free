import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file de524937 · MIT License · https://authui.pro/license

/**
 * Shared parts of the AI model and preference pictures: the assistant's violet, the periwinkle
 * isometric palette of the model stack and the Team gate, the tonal palette of the preference
 * cards. Literal light/dark pairs (shadcn has no accent hues).
 */

/** The assistant's violet as a fill, a text colour and its soft tint. */
export const AI_FILL = "fill-[#5a37ee] dark:fill-[#b3a1ff]"
export const AI_TEXT = "text-[#5a37ee] dark:text-[#b3a1ff]"
export const AI_TINT_BG = "bg-[#f1edff] dark:bg-[#241d3d]"

/** A four-pointed spark centred on (cx, cy), radius r. */
export function aiSpark(cx: number, cy: number, r: number): string {
  const k = r * 0.07
  const n = (v: number) => String(Math.round(v * 100) / 100)
  return `M${n(cx)} ${n(cy - r)} Q${n(cx + k)} ${n(cy - k)} ${n(cx + r)} ${n(cy)} Q${n(cx + k)} ${n(cy + k)} ${n(cx)} ${n(cy + r)} Q${n(cx - k)} ${n(cy + k)} ${n(cx - r)} ${n(cy)} Q${n(cx - k)} ${n(cy - k)} ${n(cx)} ${n(cy - r)}Z`
}

/** Faces of the isometric pictures: slab, pale plates, deeper plates, orange crate. */
export type ModelIsoTone =
  "st" | "sl" | "sr" | "pt" | "pl" | "pr" | "qt" | "ql" | "qr" | "ct" | "cl" | "cr"

const ISO: Record<ModelIsoTone, string> = {
  st: "fill-[#f3f4f8] stroke-[#c9cee6] dark:fill-[#2e323c] dark:stroke-[#4a4f5e]",
  sl: "fill-[#e3e5ec] stroke-[#c9cee6] dark:fill-[#262a33] dark:stroke-[#4a4f5e]",
  sr: "fill-[#d5d8e2] stroke-[#c9cee6] dark:fill-[#20232b] dark:stroke-[#4a4f5e]",
  pt: "fill-[#eef0fe] stroke-[#b4bcef] dark:fill-[#7c83e0] dark:stroke-[#8f96ea]",
  pl: "fill-[#c7cdfb] stroke-[#b4bcef] dark:fill-[#4b51a8] dark:stroke-[#8f96ea]",
  pr: "fill-[#a5b0f7] stroke-[#b4bcef] dark:fill-[#3d4392] dark:stroke-[#8f96ea]",
  qt: "fill-[#e4e8ff] stroke-[#9aa5ee] dark:fill-[#8a91ea] dark:stroke-[#9ca2f0]",
  ql: "fill-[#b6bef9] stroke-[#9aa5ee] dark:fill-[#565cb8] dark:stroke-[#9ca2f0]",
  qr: "fill-[#8f9cf3] stroke-[#9aa5ee] dark:fill-[#484e9e] dark:stroke-[#9ca2f0]",
  ct: "fill-[#f7c08a] stroke-[#d9853f] dark:fill-[#f2b679] dark:stroke-[#b86e30]",
  cl: "fill-[#f0a35c] stroke-[#d9853f] dark:fill-[#d98a45] dark:stroke-[#b86e30]",
  cr: "fill-[#d9853f] stroke-[#d9853f] dark:fill-[#b86e30] dark:stroke-[#b86e30]",
}

/** The orange accent of the isometric pictures (a spark, a label strip). */
export const ISO_ORANGE = "fill-[#f0a35c] dark:fill-[#e8964f]"
/** Text lines laid on a plate. */
export const ISO_CHIP = "fill-[#b6bef9] dark:fill-[#6a75b8]"

/** One face of an isometric block. */
export function IsoFace({
  tone,
  className,
  ...props
}: ComponentProps<"polygon"> & { tone: ModelIsoTone }) {
  return <polygon strokeWidth="1" className={cn(ISO[tone], className)} {...props} />
}

/** A block given as [left, right, top] point lists, in one tone family. */
export function IsoBlock({
  faces,
  tone,
}: {
  faces: readonly [string, string, string]
  tone: "s" | "p" | "q" | "c"
}) {
  const [l, r, t] = faces
  return (
    <>
      <IsoFace tone={`${tone}l`} points={l} />
      <IsoFace tone={`${tone}r`} points={r} />
      <IsoFace tone={`${tone}t`} points={t} />
    </>
  )
}

/** A round badge floating over an isometric picture: `ok` turns its ring green. */
export function IsoBadge({
  cx,
  cy,
  r,
  ok = false,
}: {
  cx: number
  cy: number
  r: number
  ok?: boolean
}) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r}
      strokeWidth="1.5"
      className={cn(
        "fill-[#f6f7fb] dark:fill-[#23262d]",
        ok ? ISO_OK_STROKE : "stroke-[#d5d9ea] dark:stroke-[#3d4250]",
      )}
    />
  )
}

/** Green of a done badge, and the badge's glyph blue. */
export const ISO_OK_STROKE = "stroke-[#166534] dark:stroke-[#4ade80]"
export const ISO_GLYPH_STROKE = "stroke-[#4c5bd4] dark:stroke-[#9aa5ee]"

/** The tonal palette of the preference pictures. */
export const TONAL = {
  blob: "fill-[#e8ebff] dark:fill-[#2b3050]",
  card: "fill-[#ffe3a3] dark:fill-[#5a4920]",
  track: "fill-[#d9b86a] dark:fill-[#8a7038]",
  line: "fill-[#d9b86a] dark:fill-[#f5d68a]",
  knob: "fill-[#7a5a14] dark:fill-[#ffd98a]",
  mint: "fill-[#c6ecd6] dark:fill-[#1f4532]",
  green: "fill-[#1f6b45] dark:fill-[#7fd6a6]",
  pink: "fill-[#ffd0dc] dark:fill-[#6a3a4c]",
  periwinkle: "fill-[#c9cffd] dark:fill-[#5a63a8]",
} as const

/**
 * The model stack (in a `viewBox` around -24 6 304 194): a grey slab, two pale plates and a
 * deeper top plate with an orange label strip and two text lines, an orange spark to the left.
 */
export function ModelStackIso() {
  return (
    <>
      <IsoBlock
        tone="s"
        faces={[
          "26.1,124 130,184 130,192 26.1,132",
          "233.9,124 130,184 130,192 233.9,132",
          "130,64 233.9,124 130,184 26.1,124",
        ]}
      />
      {[101, 83].map((y) => (
        <IsoBlock
          key={y}
          tone="p"
          faces={[
            `74.6,${String(y)} 130,${String(y + 32)} 130,${String(y + 41)} 74.6,${String(y + 9)}`,
            `185.4,${String(y)} 130,${String(y + 32)} 130,${String(y + 41)} 185.4,${String(y + 9)}`,
            `130,${String(y - 32)} 185.4,${String(y)} 130,${String(y + 32)} 74.6,${String(y)}`,
          ]}
        />
      ))}
      <IsoBlock
        tone="q"
        faces={[
          "74.6,65 130,97 130,106 74.6,74",
          "185.4,65 130,97 130,106 185.4,74",
          "130,33 185.4,65 130,97 74.6,65",
        ]}
      />
      <polygon points="130,44.5 147.3,54.5 136.9,60.5 119.6,50.5" className={ISO_ORANGE} />
      <polygon points="112.7,54.5 147.3,74.5 142.1,77.5 107.5,57.5" className={ISO_CHIP} />
      <polygon points="102.3,60.5 128.3,75.5 123.1,78.5 97.1,63.5" className={ISO_CHIP} />
      <path d={aiSpark(40, 41, 15)} className={ISO_ORANGE} />
    </>
  )
}

/**
 * The Team gate on its slab (in a `viewBox` around 26 -6 219 140): a periwinkle arch, an orange
 * crate of three stacked boxes past it, two plate cubes beside the gate; `outside` adds the two
 * cubes still waiting in front of it.
 */
export function TeamGateIso({ outside = false }: { outside?: boolean }) {
  const cube = (x: number, y: number) => {
    const r = (v: number) => String(Math.round(v * 10) / 10)
    const [a, b, c] = [r(x), r(x + 12.1), r(x + 24.2)] as const
    const [t, m, d, u, yy] = [r(y - 7), r(y + 7), r(y + 23), r(y + 16), r(y)] as const
    return [
      `${a},${yy} ${b},${m} ${b},${d} ${a},${u}`,
      `${c},${yy} ${b},${m} ${b},${d} ${c},${u}`,
      `${b},${t} ${c},${yy} ${b},${m} ${a},${yy}`,
    ] as const
  }
  return (
    <>
      <IsoBlock
        tone="s"
        faces={[
          "39.4,47 169.3,122 169.3,130 39.4,55",
          "229.9,87 169.3,122 169.3,130 229.9,95",
          "100,12 229.9,87 169.3,122 39.4,47",
        ]}
      />
      {outside && (
        <>
          <IsoBlock tone="p" faces={cube(74.9, 24.5)} />
          <IsoBlock tone="p" faces={cube(93.9, 35.5)} />
        </>
      )}
      <IsoBlock
        tone="q"
        faces={[
          "145,12 153.7,17 153.7,61 145,56",
          "162.4,12 153.7,17 153.7,61 162.4,56",
          "153.7,7 162.4,12 153.7,17 145,12",
        ]}
      />
      <IsoBlock
        tone="q"
        faces={[
          "106.9,26 115.6,31 115.6,39 106.9,34",
          "162.4,4 115.6,31 115.6,39 162.4,12",
          "153.7,-1 162.4,4 115.6,31 106.9,26",
        ]}
      />
      <IsoBlock
        tone="q"
        faces={[
          "106.9,34 115.6,39 115.6,83 106.9,78",
          "124.2,34 115.6,39 115.6,83 124.2,78",
          "115.6,29 124.2,34 115.6,39 106.9,34",
        ]}
      />
      <IsoBlock tone="p" faces={cube(142.4, 63.5)} />
      <IsoBlock tone="p" faces={cube(161.5, 74.5)} />
      {[102, 96, 90].map((y) => (
        <IsoBlock
          key={y}
          tone="c"
          faces={[
            `157.2,${String(y)} 167.5,${String(y + 6)} 167.5,${String(y + 11)} 157.2,${String(y + 5)}`,
            `177.9,${String(y)} 167.5,${String(y + 6)} 167.5,${String(y + 11)} 177.9,${String(y + 5)}`,
            `167.5,${String(y - 6)} 177.9,${String(y)} 167.5,${String(y + 6)} 157.2,${String(y)}`,
          ]}
        />
      ))}
    </>
  )
}

/** A badge's glyph stroke (2.2, round). */
export function IsoGlyph({ ok = false, ...props }: ComponentProps<"path"> & { ok?: boolean }) {
  return (
    <path
      fill="none"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={ok ? ISO_OK_STROKE : ISO_GLYPH_STROKE}
      {...props}
    />
  )
}

/** Where the card colour may be see-through (glass themes), dark mode uses the opaque page colour. */
export const ON_TINT = "stroke-white dark:stroke-background"

/** Skeleton fill of the Team card pictures. */
export const PH = "fill-muted-foreground/40 dark:fill-muted-foreground/45"

/** The Team card's row of five member avatars, `gap` apart from (x, y). */
export function TeamAvatars({ x, y, gap }: { x: number; y: number; gap: number }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <circle
          key={i}
          cx={x + i * gap}
          cy={y}
          r="8"
          strokeWidth="2"
          className={cn("stroke-card dark:stroke-background", PH)}
        />
      ))}
    </>
  )
}
