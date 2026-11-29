import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import {
  INK_BLOB,
  INK_BLOB_SOFT,
  INK_FILL,
  INK_UNDER,
  InkLine,
} from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file f5753440 · MIT License · https://authui.pro/license

const BUBBLE =
  "M66 28 H128 A12 12 0 0 1 140 40 V76 A12 12 0 0 1 128 88 H92 L76 102 V88 H66 A12 12 0 0 1 54 76 V40 A12 12 0 0 1 66 28Z"
const SHIELD =
  "M0 -22 C8 -18 14 -17 18 -17 V0 C18 12 10 19 0 23 C-10 19 -18 12 -18 0 V-17 C-14 -17 -8 -18 0 -22Z"

/**
 * Ink drawing: a speech bubble with a solid sparkle on a yellow blob, a ticked shield at its
 * corner: the assistant, used safely.
 */
export function SparkBubbleShieldInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg viewBox="20 2 176 120" width="211" height="144" fill="none" className="block">
        <path
          d="M64 34 C80 12 130 10 146 28 C164 48 162 88 144 106 C124 126 84 124 66 106 C48 88 48 54 64 34Z"
          className={INK_BLOB}
        />
        <path
          d="M30 40 C32 32 44 30 48 36 C52 43 46 50 38 50 C32 50 28 46 30 40Z"
          className={INK_BLOB_SOFT}
        />
        <path d={BUBBLE} className={INK_UNDER} />
        <path d={BUBBLE} strokeWidth="2.2" strokeLinejoin="round" className={INK_FILL} />
        <path
          d="M97 40 Q97 58 115 58 Q97 58 97 76 Q97 58 79 58 Q97 58 97 40Z"
          className="fill-foreground"
        />
        <g transform="translate(144 70)">
          <path d={SHIELD} className={INK_UNDER} />
          <path d={SHIELD} strokeWidth="2.2" strokeLinejoin="round" className={INK_FILL} />
          <InkLine d="M-7 1 L-2 6 L8 -5" />
        </g>
        <InkLine
          thin
          d="M156 24 l8 -6 M162 36 l10 -1 M40 92 l-8 4 M44 102 l-6 8"
          strokeWidth={1.8}
        />
      </svg>
    </SceneRoot>
  )
}
