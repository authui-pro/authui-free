import type { SVGProps } from "react"

import { PencilSketch } from "./pencil-sketch"

import { headPath, shouldersPath } from "./ownership-art-parts"

// Copyright (c) 2026 AuthUI · shared file 3b161797 · MIT License · https://authui.pro/license

/**
 * Over the leave confirmation: the workspace as a doorway with its door
 * swung open, the person already outside and walking on, and inside the
 * place they stood — dashed, because that is the product's line for
 * "room for one more": the place stays, and a new invitation fills it
 * again. The person is drawn by the same hand as the transfer's two
 * (`ownership-art-parts`), so the two dialogs of the Members story read
 * as one set.
 */
const INSIDE_X = 66
const OUTSIDE_X = 156
const HEAD_Y = 60

export function LeaveDialogArt(props: SVGProps<SVGSVGElement>) {
  return (
    <PencilSketch viewBox="0 0 200 110" {...props}>
      {/* The doorway: two jambs and the lintel, the left jamb gone over twice. */}
      <path
        d="M38.6 96.4 C38 72 39.2 46 38.4 21.6 C58 20.8 78 22.4 96.6 21.2 C97.2 46 96.2 72 96.8 96.8"
        strokeOpacity={0.65}
      />
      <path d="M40.4 92 C40 70 41 46 40.2 25.4" strokeOpacity={0.25} />

      {/* The door, swung open outward on its right-hand hinge. */}
      <path
        d="M97.4 22.4 C104 25 110 27.6 116.6 29.8 C117.2 52 116.4 70 117 89.6 C110.4 91.8 104 94 97.6 96.2"
        strokeOpacity={0.6}
      />
      <path d="M110.8 58.4 C111.6 59.6 111.4 61.2 110.4 62" strokeWidth={1.7} strokeOpacity={0.7} />
      <path
        d="M101 34 L113.4 39.2 M101 46 L113.4 51 M101 70 L113.4 74.2 M101 82 L113.4 86"
        strokeWidth={1}
        strokeOpacity={0.22}
      />

      {/* Where they stood: the place kept, empty. */}
      <path d={headPath(INSIDE_X, HEAD_Y, 9)} strokeDasharray="3 4" strokeOpacity={0.35} />
      <path
        d={shouldersPath(INSIDE_X, HEAD_Y + 12, 18, 0.4)}
        strokeDasharray="3 4"
        strokeOpacity={0.35}
      />

      {/* The person outside, walking on. */}
      <path d={headPath(OUTSIDE_X, HEAD_Y, 10)} strokeOpacity={0.65} />
      <path d={shouldersPath(OUTSIDE_X, HEAD_Y + 13, 21, -0.6)} strokeOpacity={0.6} />
      <path
        d="M126.6 52.4 C130 51.6 132.8 52.2 135.4 53.4 M125.4 61 C129.2 60.4 132.4 61 134.8 62"
        strokeWidth={1.1}
        strokeOpacity={0.28}
      />

      {/* The ground, gone over twice. */}
      <path d="M16.4 96.8 C62 95.4 134 98 184.6 96.4" strokeOpacity={0.5} />
      <path d="M22 98.4 C72 97.4 130 99.2 178.4 98" strokeOpacity={0.22} />
    </PencilSketch>
  )
}
