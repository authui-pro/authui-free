import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import {
  INK_BLOB,
  INK_BLOB_SOFT,
  INK_FILL,
  INK_UNDER,
  InkLine,
} from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 770d84c4 · MIT License · https://authui.pro/license

const SHEET = "M24 14H74A6 6 0 0 1 80 20V86A6 6 0 0 1 74 92H24A6 6 0 0 1 18 86V20A6 6 0 0 1 24 14Z"

/** Ink drawing: a checklist with every step ticked and a planted flag on a yellow blob: a run done. */
export function StepsFlagInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg viewBox="2 2 128 104" className="h-[146px] w-[180px] overflow-visible">
        <path
          d="M38 32C44 24 88 22 98 30C106 38 104 88 96 98C86 106 44 104 36 98C28 88 30 40 38 32Z"
          className={INK_BLOB}
        />
        <path d={SHEET} className={INK_UNDER} />
        <path d={SHEET} strokeWidth="2.2" className={INK_FILL} />
        <InkLine d="M30 34l4 4 7-8M48 34h22M30 54l4 4 7-8M48 54h16M30 74l4 4 7-8M48 74h20" />
        <InkLine d="M98 96V20M90 96h16" />
        <path
          d="M98 22C106 18 112 26 122 22V44C112 48 106 40 98 44"
          strokeWidth="2.2"
          strokeLinejoin="round"
          className={`${INK_BLOB_SOFT} stroke-foreground`}
        />
        <InkLine d="M112 10l4-4M120 14l6-2M8 70l-4 2M10 80l-5 4" />
      </svg>
    </SceneRoot>
  )
}
