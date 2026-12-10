import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import {
  INK_BLOB,
  INK_BLOB_SOFT,
  INK_FILL,
  INK_UNDER,
  InkLine,
} from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 4841a22d · MIT License · https://authui.pro/license

const FRONT = "M104 88 L214 88 L214 152 L104 152 Z"
const SIDE = "M214 88 L240 72 L240 136 L214 152 Z"
const BACK_FLAP = "M130 72 L240 72 L234 56 L136 56 Z"
const OPENING = "M104 88 L130 72 L240 72 L214 88 Z"
const LEFT_FLAP = "M104 88 L130 72 L96 76 L70 92 Z"
const RIGHT_FLAP = "M214 88 L240 72 L264 88 L238 104 Z"

/** A box face or flap: opaque under the card's fill, outlined in ink. */
function BoxFace({ d }: { d: string }) {
  return (
    <>
      <path d={d} className={INK_UNDER} />
      <path d={d} strokeWidth="2.2" strokeLinejoin="round" className={INK_FILL} />
    </>
  )
}

/**
 * Ink drawing: an open box with two ready UI blocks sticking out of it (a sign-in card and a
 * settings panel with switches), `>_` on its front: blocks delivered by the CLI.
 */
export function BlocksBoxInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg viewBox="62 0 214 160" className="h-[160px] w-[214px] overflow-visible">
        <path
          d="M88 92 C90 50 130 28 172 30 C220 32 256 62 252 102 C248 142 200 158 158 156 C114 154 86 128 88 92 Z"
          className={INK_BLOB}
        />
        <BoxFace d={BACK_FLAP} />
        <path
          d={OPENING}
          strokeWidth="2.2"
          strokeLinejoin="round"
          className={`${INK_BLOB_SOFT} stroke-foreground`}
        />
        <BoxFace d={LEFT_FLAP} />
        <g transform="translate(6 0) rotate(-12 144 52)">
          <rect x="112" y="14" width="64" height="76" rx="6" className={INK_UNDER} />
          <rect
            x="112"
            y="14"
            width="64"
            height="76"
            rx="6"
            strokeWidth="2.2"
            className={INK_FILL}
          />
          <circle
            cx="144"
            cy="27"
            r="5"
            strokeWidth="2"
            className={`${INK_BLOB} stroke-foreground`}
          />
          <InkLine d="M131 39 H157" strokeWidth={3} />
          <rect
            x="120"
            y="46"
            width="48"
            height="8"
            rx="3"
            strokeWidth="1.5"
            className="stroke-foreground fill-none"
          />
          <rect
            x="120"
            y="58"
            width="48"
            height="8"
            rx="3"
            strokeWidth="1.5"
            className="stroke-foreground fill-none"
          />
          <rect x="120" y="71" width="48" height="8" rx="4" className="fill-foreground" />
        </g>
        <g transform="rotate(10 200 56)">
          <rect x="166" y="32" width="68" height="48" rx="6" className={INK_UNDER} />
          <rect
            x="166"
            y="32"
            width="68"
            height="48"
            rx="6"
            strokeWidth="2.2"
            className={INK_FILL}
          />
          <InkLine thin d="M175 46 H200" />
          <rect
            x="208"
            y="41.5"
            width="18"
            height="9"
            rx="4.5"
            strokeWidth="1.6"
            className={`${INK_BLOB} stroke-foreground`}
          />
          <circle cx="221.5" cy="46" r="2.4" className="fill-foreground" />
          <InkLine thin d="M173 56 H227" className="opacity-35" />
          <InkLine thin d="M175 66 H196" />
          <rect
            x="208"
            y="61.5"
            width="18"
            height="9"
            rx="4.5"
            strokeWidth="1.6"
            className="stroke-foreground fill-none"
          />
          <circle cx="212.5" cy="66" r="2.4" className="fill-foreground" />
        </g>
        <BoxFace d={FRONT} />
        <BoxFace d={SIDE} />
        <BoxFace d={RIGHT_FLAP} />
        <InkLine d="M142 110 L150 116 L142 122" strokeWidth={2.6} />
        <InkLine d="M156 125 H172" strokeWidth={2.6} />
      </svg>
    </SceneRoot>
  )
}
