import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import {
  INK_BLOB,
  INK_BLOB_SOFT,
  INK_FILL,
  INK_UNDER,
  InkLine,
} from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file a355b937 · MIT License · https://authui.pro/license

const LEAF = "M121 22 L157.6 31.4 C158 66 157.4 100 158 133.4 L121 140 C120.6 100 121.4 60 121 22 Z"
const TAG = "M128 92 L141 92 L141 112 L134.5 118 L128 112 Z"

/** Ink drawing: a door left ajar, a key on a tag in its lock and yellow light from the doorway. */
export function WelcomeDoorInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg viewBox="0 0 320 160" className="h-[150px] w-[300px] overflow-visible">
        <path d="M163 28 L209 26 L208 142 L164 140 Z" className={INK_BLOB} />
        <path d="M156 140 L204 140 L252 156 L170 156 Z" className={INK_BLOB_SOFT} />
        <circle cx="236" cy="34" r="8" className={INK_BLOB} />
        <InkLine d="M118 141 C118 104 117.6 60 118.4 22.6 Q118.6 19.6 121.6 19.6 C148 19.2 176 20 200.4 19.6 Q203.4 19.8 203.4 22.8 C203 60 203.6 104 203.2 141" />
        <InkLine d="M86 141.4 C130 140.6 190 141.6 254 140.8" />
        <path d={LEAF} className={INK_UNDER} />
        <path d={LEAF} strokeWidth="2.2" strokeLinejoin="round" className={INK_FILL} />
        <circle cx="149" cy="80" r="3.6" strokeWidth="2" className={INK_FILL} />
        <InkLine d="M149 83.6 L149 90" />
        <circle cx="149" cy="97" r="7.5" strokeWidth="2" className={INK_FILL} />
        <InkLine thin d="M151.6 97 a2.6 2.6 0 1 1 -5.2 0 a2.6 2.6 0 1 1 5.2 0" />
        <InkLine d="M149 104.5 L149 130 M149 121 L155 121 M149 126.5 L154 126.5" />
        <g transform="rotate(-24 140 92)">
          <path d={TAG} className={INK_UNDER} />
          <path d={TAG} strokeWidth="2" strokeLinejoin="round" className={INK_FILL} />
          <InkLine thin d="M136.3 97 a1.8 1.8 0 1 1 -3.6 0 a1.8 1.8 0 1 1 3.6 0" />
        </g>
        <InkLine d="M213 40 L224 34 M215 56 L228 56 M210 72 L221 77" />
      </svg>
    </SceneRoot>
  )
}
