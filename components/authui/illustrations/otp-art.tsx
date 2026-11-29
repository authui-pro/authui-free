import type { SVGProps } from "react"

import { PencilSketch } from "./pencil-sketch"

// Copyright (c) 2026 AuthUI · shared file 0f81256b · MIT License · https://authui.pro/license

/**
 * The one-time-code step: a message that has just come in — a speech bubble, which fits an
 * email and a text alike — with a line of text and the six-digit code in it, the digits masked
 * as dots since the art carries no numbers. What is here: the code, delivered. What is
 * missing: typing it into the boxes under the picture.
 *
 * Tried first as a small bubble over a row of half-filled code boxes; it repeated the real
 * input right below it and came out flat beside the magic-link picture.
 */

const CODE_Y = 38
const CODE_W = 12
const CODE_H = 15
const CODE_GAP = 4.4
const CODE_X = 27
const DIGITS = [0, 1, 2, 3, 4, 5]

const n = (value: number) => String(Math.round(value * 10) / 10)

/** One digit box of the code, bowing the other way on every other box, not quite closed. */
function digitBox(index: number): string {
  const x = CODE_X + index * (CODE_W + CODE_GAP)
  const b = index % 2 === 0 ? 0.6 : -0.6
  const x2 = x + CODE_W
  const y = CODE_Y
  const y2 = CODE_Y + CODE_H
  const r = 2.6
  return [
    `M${n(x + r + 0.3)} ${n(y + 0.2)}`,
    `C${n(x + CODE_W * 0.4)} ${n(y - b)} ${n(x + CODE_W * 0.6)} ${n(y + b)} ${n(x2 - r)} ${n(y - 0.1)}`,
    `Q${n(x2 + 0.2)} ${n(y - 0.2)} ${n(x2 + 0.1)} ${n(y + r)}`,
    `C${n(x2 + b)} ${n(y + CODE_H * 0.4)} ${n(x2 - b)} ${n(y + CODE_H * 0.6)} ${n(x2 - 0.1)} ${n(y2 - r)}`,
    `Q${n(x2 + 0.1)} ${n(y2 + 0.2)} ${n(x2 - r)} ${n(y2 + 0.1)}`,
    `C${n(x + CODE_W * 0.6)} ${n(y2 + b)} ${n(x + CODE_W * 0.4)} ${n(y2 - b)} ${n(x + r)} ${n(y2 - 0.1)}`,
    `Q${n(x - 0.2)} ${n(y2)} ${n(x - 0.1)} ${n(y2 - r)}`,
    `C${n(x - b)} ${n(y + CODE_H * 0.6)} ${n(x + b)} ${n(y + CODE_H * 0.4)} ${n(x + 0.2)} ${n(y + r + 0.8)}`,
  ].join(" ")
}

/** A small filled dot: a masked digit. */
function dot(cx: number, cy: number): string {
  return `M${n(cx - 1.8)} ${n(cy)} a1.8 1.8 0 1 0 3.6 0 a1.8 1.8 0 1 0 -3.6 0 Z`
}

export function OtpArt(props: SVGProps<SVGSVGElement>) {
  return (
    <PencilSketch viewBox="10 -6 130 96" {...props}>
      {/* The message, its tail at the bottom left; its top gone over twice. */}
      <path
        d="M27.4 14.4 C50 13.6 90 14.6 117 13.8 Q124.4 13.8 124.2 21 C124.6 34 123.8 50 124.2 62.6 Q124.2 70.2 117 70 C95 70.6 70 69.6 47.4 70.2 L32.6 81.6 L35.4 70 C33 70 30.4 70.2 28 70 Q20.6 70.2 20.8 62.8 C20.2 50 21.2 34 20.6 21.6 Q20.8 14.6 26.2 14.6"
        strokeOpacity={0.65}
      />
      <path d="M29.6 12 C52 11.4 90 12.2 114.6 11.6" strokeOpacity={0.25} />

      {/* A line of text before the code. */}
      <path d="M30 26.4 C46 26 64 26.8 82.4 26.2" strokeOpacity={0.4} />

      {/* The code: six boxes, each digit masked as a dot. */}
      {DIGITS.map((index) => (
        <path key={index} d={digitBox(index)} strokeOpacity={0.6} />
      ))}
      <path
        d={DIGITS.map((index) =>
          dot(
            CODE_X + index * (CODE_W + CODE_GAP) + CODE_W / 2 + (index % 2 === 0 ? 0.2 : -0.2),
            CODE_Y + CODE_H / 2,
          ),
        ).join(" ")}
        fill="currentColor"
        fillOpacity={0.7}
        strokeOpacity={0.7}
      />

      {/* Shade in the bubble's lower right corner. */}
      <path
        d="M106 68.4 L112.4 62 M113 68.6 L119.4 62.2 M119.4 68.2 L123 64.6"
        strokeWidth={1}
        strokeOpacity={0.22}
      />

      {/* Rays: it has just arrived. */}
      <path
        d="M127.6 9.6 L131.8 5.4 M129.8 16.2 L135.4 15 M121.6 7.4 L122.4 3.2"
        strokeWidth={1.2}
        strokeOpacity={0.35}
      />
    </PencilSketch>
  )
}
