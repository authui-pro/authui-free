import type { SVGProps } from "react"

import { PencilSketch, sparkPath } from "./pencil-sketch"

// Copyright (c) 2026 AuthUI · shared file fb8f6cd2 · MIT License · https://authui.pro/license

/**
 * The picture the AI usage pane shows before anything was spent: the
 * month's chart, half sketched, with the pencil still on it.
 *
 * `PencilSketch` owns the grain and says why the drawing is fixed path
 * data; the wobble and the second pass over the axes are drawn here.
 */

const BASE = 141

/** x, top — four finished bars; the fifth is the one being drawn. */
const BARS = [
  { x: 56, top: 112 },
  { x: 96, top: 90 },
  { x: 136, top: 101 },
  { x: 176, top: 70 },
] as const
const BAR_WIDTH = 24

/** An open-bottomed bar whose sides lean and whose top sags a little —
 * the offsets alternate by index so no two bars are the same stroke. */
function barPath(x: number, top: number, index: number): string {
  const lean = index % 2 === 0 ? 0.9 : -0.7
  const right = x + BAR_WIDTH
  const middle = (BASE + top) / 2
  return [
    `M${x - lean * 0.4} ${BASE + 0.6}`,
    `Q${x + lean} ${middle} ${x + 0.4} ${top + 0.8}`,
    `Q${x + BAR_WIDTH / 2} ${top - lean} ${right + 0.6} ${top + 0.3}`,
    `Q${right - lean} ${middle} ${right + lean * 0.5} ${BASE + 0.4}`,
  ].join(" ")
}

/** Slanted shading strokes, each wholly inside the bar so nothing needs
 * a clip path (and a second id). */
function hatchPath(x: number, top: number): string {
  const strokes: string[] = []
  for (let y = BASE - 4; y - 9 >= top + 3; y -= 7) {
    strokes.push(`M${x + 3} ${y} L${x + BAR_WIDTH - 3} ${y - 9}`)
  }
  return strokes.join(" ")
}

export function UsageEmptyArt(props: SVGProps<SVGSVGElement>) {
  return (
    <PencilSketch viewBox="0 0 320 168" {...props}>
      {/* Axes, each gone over twice. */}
      <path d="M27 142 C80 140.4 150 143.6 214 141.6 S272 142.6 294 141" strokeOpacity={0.6} />
      <path d="M31 143.4 C92 142 172 144.8 290 142.6" strokeOpacity={0.25} />
      <path d="M36 151 C35 110 37.4 70 36 26" strokeOpacity={0.6} />
      <path d="M37.6 148 C36.8 100 38.6 62 37.4 31" strokeOpacity={0.25} />
      {/* Ticks on the value axis. */}
      <path
        d="M31.5 112.4 L40 111.6 M32 83.6 L40.4 84.2 M31.6 55.2 L40.2 54.6"
        strokeOpacity={0.4}
      />

      {BARS.map(({ x, top }, index) => (
        <g key={x}>
          <path d={hatchPath(x, top)} strokeWidth={1} strokeOpacity={0.22} />
          <path d={barPath(x, top, index)} strokeOpacity={0.6} />
        </g>
      ))}

      {/* The bar in progress: a side, half a top, and where the rest
       * will go — dashed, this application's line for "room for one
       * more". */}
      <path d="M215.6 141.4 Q216.8 96 216.2 52.8 Q224 51.2 232 52" strokeOpacity={0.6} />
      <path d="M233 52.4 L240.4 52 Q239.4 98 240.6 141" strokeOpacity={0.3} strokeDasharray="3 5" />

      {/* The pencil, tip on the line it is drawing. */}
      <g transform="translate(232 52) rotate(-40)">
        <path d="M0 0 L14 -5 L14 5 Z" strokeOpacity={0.7} />
        <path
          d="M0 0 L5.4 -1.9 L5.4 1.9 Z"
          fill="currentColor"
          fillOpacity={0.7}
          strokeOpacity={0.7}
        />
        <path d="M14 -5 L54 -5.4 M14 5 L54 5.2 M14.6 0 L53.4 -0.2" strokeOpacity={0.7} />
        <path
          d="M54 -5.4 L54.2 5.2 M59 -5.4 L59.2 5.2 M54 -5.4 L59 -5.4 M54.2 5.2 L59.2 5.2"
          strokeOpacity={0.7}
        />
        <path d="M59 -5.4 L64 -5.2 Q67.4 0 64.2 5.2 L59.2 5.2" strokeOpacity={0.7} />
        <path d="M18 2.6 L50 2.4 M22 -2.6 L46 -2.8" strokeWidth={0.9} strokeOpacity={0.25} />
      </g>

      <path d={sparkPath(118, 40, 9)} strokeOpacity={0.55} />
      <path d={sparkPath(140, 58, 4.5)} strokeOpacity={0.4} />
      <path d={sparkPath(88, 62, 3.5)} strokeOpacity={0.3} />
    </PencilSketch>
  )
}
