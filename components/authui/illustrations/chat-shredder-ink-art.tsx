import type { ComponentProps } from "react"

import { AssistantArtScene } from "./ai-assistant-parts"
import {
  INK_BLOB,
  INK_BLOB_SOFT,
  INK_FILL,
  INK_UNDER,
  InkLine,
} from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 0cc7c5b3 · MIT License · https://authui.pro/license

const SLOT =
  "M82 66H138A4 4 0 0 1 142 70V76A4 4 0 0 1 138 80H82A4 4 0 0 1 78 76V70A4 4 0 0 1 82 66Z"

/** Ink drawing: a chat bubble fed into a shredder on a yellow blob, paper strips falling out. */
export function ChatShredderInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <AssistantArtScene
      box={[30, 10, 164, 112]}
      width={200}
      height={137}
      className={className}
      {...props}
    >
      <path
        d="M84 40c22-14 74-12 86 8 10 18 6 56-16 64-26 10-70 6-84-8-14-16-12-48 14-64z"
        className={INK_BLOB}
      />
      <path
        d="M70 18h56c6 0 10 4 10 10v22c0 6-4 10-10 10H96l-14 12 2-12H70c-6 0-10-4-10-10V28c0-6 4-10 10-10z"
        strokeWidth="2.2"
        className={`${INK_BLOB_SOFT} stroke-foreground`}
      />
      <InkLine d="M74 32h40M74 42h26" />
      <path d={SLOT} className={INK_UNDER} />
      <path d={SLOT} strokeWidth="2.2" className={INK_FILL} />
      <InkLine strokeWidth={2} d="M86 80v22M96 80v16M106 80v24M116 80v14M126 80v20M136 80v12" />
      <InkLine strokeWidth={2} d="M150 24l8-6M154 38h10M48 88l-8 4M52 100l-9 2" />
    </AssistantArtScene>
  )
}
