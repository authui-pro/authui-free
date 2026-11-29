import type { ComponentProps } from "react"

import { InkShape, TrustInkScene } from "./ai-trust-a-parts"
import { INK_BLOB } from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 7fa6a907 · MIT License · https://authui.pro/license

const BUBBLE =
  "M70 20H150A12 12 0 0 1 162 32V70A12 12 0 0 1 150 82H112L96 96V82H70A12 12 0 0 1 58 70V32A12 12 0 0 1 70 20Z"
const TILT = "rotate(-4 110 58)"

/** Ink: a tilted chat bubble with lines and a spark over a yellow blob, a check in a circle below. */
export function AssistantReadyInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TrustInkScene width={220} height={141} viewBox="0 0 200 128" className={className} {...props}>
      <path
        d="M44 44C56 20 98 14 118 30C136 44 134 80 116 96C96 112 58 110 44 92C32 78 34 58 44 44Z"
        className={`${INK_BLOB} stroke-none`}
      />
      <InkShape d={BUBBLE} transform={TILT} />
      <path d="M74 40H112M74 54H128M74 68H100" transform={TILT} />
      <path
        d="M140 36Q140 48 152 48Q140 48 140 60Q140 48 128 48Q140 48 140 36Z"
        transform={TILT}
        className="fill-foreground stroke-none"
      />
      <InkShape d="M156 78A16 16 0 1 1 156 110A16 16 0 1 1 156 78Z" />
      <path d="M149 94 154 99 163 89" />
      <path d="M176 70l9-3M178 82l10 2M30 30l-6-6M24 44l-9-1" strokeWidth={1.8} />
    </TrustInkScene>
  )
}
