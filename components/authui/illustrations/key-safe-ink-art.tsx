import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import {
  INK_BLOB,
  INK_BLOB_SOFT,
  INK_FILL,
  INK_UNDER,
  InkLine,
} from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file f0e61d29 · MIT License · https://authui.pro/license

const TAG = "M40 18 H76 L82 26 L76 34 H40 Z"

/** Ink drawing: a key dropping into the slot of a safe on a yellow blob, a tag that says "once". */
export function KeySafeInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg viewBox="28 0 196 162" className="h-[162px] w-[196px] overflow-visible">
        <path
          d="M70 58 C92 40 160 38 178 60 C196 82 192 130 170 146 C148 162 96 160 76 144 C56 128 50 76 70 58Z"
          className={INK_BLOB}
        />
        <path
          d="M186 132 C188 124 200 122 204 128 C208 135 202 142 194 142 C188 142 184 138 186 132Z"
          className={INK_BLOB_SOFT}
        />
        <rect x="60" y="60" width="112" height="88" rx="10" className={INK_UNDER} />
        <rect
          x="64"
          y="56"
          width="112"
          height="88"
          rx="10"
          strokeWidth="2.4"
          className={INK_FILL}
        />
        <rect
          x="76"
          y="68"
          width="88"
          height="64"
          rx="6"
          strokeWidth="2"
          className="stroke-foreground fill-none"
        />
        <circle
          cx="140"
          cy="100"
          r="12"
          strokeWidth="2.2"
          className="stroke-foreground fill-none"
        />
        <circle cx="140" cy="100" r="3" className="fill-foreground" />
        <InkLine thin d="M140 84 v3 M156 100 h-3 M140 116 v-3 M124 100 h3" />
        <InkLine d="M98 90 v20" strokeWidth={3} />
        <InkLine d="M72 76 h-4 M72 124 h-4" strokeWidth={3} />
        <InkLine d="M78 144 v6 h14 v-6 M148 144 v6 h14 v-6" />
        <rect x="104" y="52" width="32" height="8" rx="3" className="fill-foreground" />
        <rect x="114" y="30" width="12" height="24" className="fill-card" />
        <InkLine d="M115 33 V54 M125 33 V54" />
        <circle cx="120" cy="20" r="13" className={INK_UNDER} />
        <circle cx="120" cy="20" r="13" strokeWidth="2.4" className={INK_FILL} />
        <circle cx="120" cy="17" r="3.5" strokeWidth="2" className="stroke-foreground fill-none" />
        <InkLine thin d="M102 30 v12 M138 30 v12 M96 40 v6 M144 40 v6" />
        <InkLine thin d="M107 18 C96 14 88 16 82 22" />
        <g transform="rotate(-12 60 26)">
          <path d={TAG} className={INK_UNDER} />
          <path d={TAG} strokeWidth="2" strokeLinejoin="round" className={INK_FILL} />
          <text x="45" y="30" className="fill-foreground font-mono text-xs font-semibold">
            once
          </text>
        </g>
        <InkLine thin d="M186 50 l8 -7 M192 62 l10 -1 M180 40 l2 -10" />
      </svg>
    </SceneRoot>
  )
}
