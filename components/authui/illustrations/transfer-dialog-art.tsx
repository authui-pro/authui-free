import type { SVGProps } from "react"

import { PencilSketch } from "./pencil-sketch"

import { crownPath, headPath, shouldersPath } from "./ownership-art-parts"

// Copyright (c) 2026 AuthUI · shared file c4e5ffb0 · MIT License · https://authui.pro/license

/**
 * Over the transfer's confirmation: two people, and the crown on its way
 * from one to the other along an arc — the act the dialog asks you to
 * confirm. Nothing here is absent, so nothing is dashed: the receiver is
 * a real member, drawn as solidly as you.
 */
const GIVER_X = 52
const RECEIVER_X = 148
const HEAD_Y = 62

export function TransferDialogArt(props: SVGProps<SVGSVGElement>) {
  return (
    <PencilSketch viewBox="0 0 200 110" {...props}>
      {/* The two people, the ground under them gone over twice. */}
      <path d={headPath(GIVER_X, HEAD_Y, 10)} strokeOpacity={0.65} />
      <path d={shouldersPath(GIVER_X, HEAD_Y + 13, 21, 0.7)} strokeOpacity={0.6} />
      <path d={headPath(RECEIVER_X, HEAD_Y, 10)} strokeOpacity={0.65} />
      <path d={shouldersPath(RECEIVER_X, HEAD_Y + 13, 21, -0.6)} strokeOpacity={0.6} />
      <path d="M18.4 96.6 C64 95.2 132 97.8 182.6 96.2" strokeOpacity={0.5} />
      <path d="M24 98.2 C74 97.2 128 99 176.4 97.8" strokeOpacity={0.22} />

      {/* The way the crown travels, ending over the receiver. */}
      <path d="M58.6 42 C74 18.6 120 17 136.4 34.6" strokeWidth={1.1} strokeOpacity={0.3} />
      <path d="M130.2 33.2 L136.8 35 L135.8 28.4" strokeWidth={1.1} strokeOpacity={0.3} />

      {/* The crown, landing. */}
      <path d={crownPath(RECEIVER_X, HEAD_Y - 14.4, 9)} strokeWidth={1.8} strokeOpacity={0.7} />
      <path
        d={`M${RECEIVER_X - 6} ${HEAD_Y - 18.6} L${RECEIVER_X - 1.4} ${HEAD_Y - 25.4} M${RECEIVER_X + 1.6} ${HEAD_Y - 17.8} L${RECEIVER_X + 5.4} ${HEAD_Y - 23.2}`}
        strokeWidth={1}
        strokeOpacity={0.22}
      />
    </PencilSketch>
  )
}
