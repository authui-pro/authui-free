import type { SVGProps } from "react"

import { PencilSketch } from "./pencil-sketch"

import { cardPath, crownPath, headPath, shouldersPath } from "./ownership-art-parts"

// Copyright (c) 2026 AuthUI · shared file 571efe2f · MIT License · https://authui.pro/license

/**
 * The Transfer ownership section with nobody to hand the workspace to:
 * your card, crowned — you own it — and beside it the card that is not
 * there yet, dashed (the product's line for "room for one more"), with
 * the way across drawn faintly between them. What is here: the owner.
 * What is missing: anybody to receive it.
 */
const LEFT = { x: 40, y: 26, width: 66, height: 70 } as const
const RIGHT = { x: 138, y: 26, width: 66, height: 70 } as const

export function TransferEmptyArt(props: SVGProps<SVGSVGElement>) {
  const leftCx = LEFT.x + LEFT.width / 2
  const rightCx = RIGHT.x + RIGHT.width / 2
  return (
    <PencilSketch viewBox="0 0 244 112" {...props}>
      {/* Your card: a person, and the crown on them. The card's top
       * edge is gone over twice. */}
      <path d={cardPath(LEFT.x, LEFT.y, LEFT.width, LEFT.height, 0)} strokeOpacity={0.6} />
      <path
        d={`M${LEFT.x + 9} ${LEFT.y + 1.8} C${LEFT.x + 28} ${LEFT.y + 0.8} ${LEFT.x + 44} ${LEFT.y + 2.6} ${LEFT.x + LEFT.width - 10} ${LEFT.y + 1.6}`}
        strokeOpacity={0.25}
      />
      <path d={headPath(leftCx, 58, 9)} strokeOpacity={0.65} />
      <path d={shouldersPath(leftCx, 70, 19, 0.6)} strokeOpacity={0.6} />
      <path d={crownPath(leftCx, 45.6, 8)} strokeWidth={1.7} strokeOpacity={0.7} />

      {/* The way across — faint, because nothing can travel it yet. */}
      <path d="M113.4 61.2 C119 60.4 124 61.6 130.4 60.8" strokeWidth={1.1} strokeOpacity={0.3} />
      <path d="M126 56.6 L130.8 60.9 L126.2 65.2" strokeWidth={1.1} strokeOpacity={0.3} />

      {/* The member who is not here yet. */}
      <path
        d={cardPath(RIGHT.x, RIGHT.y, RIGHT.width, RIGHT.height, 1)}
        strokeOpacity={0.35}
        strokeDasharray="3 5"
      />
      <path d={headPath(rightCx, 58, 9)} strokeOpacity={0.35} strokeDasharray="3 4" />
      <path d={shouldersPath(rightCx, 70, 19, -0.5)} strokeOpacity={0.35} strokeDasharray="3 4" />
    </PencilSketch>
  )
}
