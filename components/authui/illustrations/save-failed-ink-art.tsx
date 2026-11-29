import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import {
  INK_BLOB,
  INK_BLOB_SOFT,
  INK_FILL,
  INK_UNDER,
  InkLine,
} from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file dacb0d34 · MIT License · https://authui.pro/license

const CLOUD = "M88 78 H50 a24 24 0 1 1 22.5 -32 h9.5 a16 16 0 1 1 0 32Z"

/** Ink drawing: an upload cloud on a yellow blob with a small cross: the save didn't go through. */
export function SaveFailedInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg viewBox="0 0 132 100" className="h-[100px] w-[132px] overflow-visible">
        <path
          d="M30 30 C48 14 92 14 108 34 C122 52 116 82 90 88 C64 94 30 90 22 70 C16 54 18 40 30 30Z"
          className={INK_BLOB}
        />
        <circle cx="16" cy="88" r="5" className={INK_BLOB_SOFT} />
        <path d={CLOUD} className={INK_UNDER} />
        <path d={CLOUD} strokeWidth="2.2" strokeLinejoin="round" className={INK_FILL} />
        <InkLine d="M64 70 V50 M56 58 l8 -8 8 8" />
        <circle cx="98" cy="74" r="11" className={INK_UNDER} />
        <circle cx="98" cy="74" r="11" strokeWidth="2.2" className={INK_FILL} />
        <InkLine d="M94 70 l8 8 M102 70 l-8 8" strokeWidth="2" />
        <InkLine thin d="M18 34 l-7 -4 M16 46 h-8 M112 24 l6 -6 M118 34 h7" />
      </svg>
    </SceneRoot>
  )
}
