import type { ComponentProps } from "react"

import { INK_BLOB, InkPaper, InkScene } from "./password-reset-ink-parts"

// Copyright (c) 2026 AuthUI · shared file bd5e5701 · MIT License · https://authui.pro/license

/** An inked envelope with a key letter sliding out of it, on a yellow blob. */
export function ResetInboxInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene className={className} {...props}>
      <path
        d="M124 46c22-20 78-18 96 4 18 22 8 64-24 72-32 8-78 4-88-20-8-20-2-42 16-56z"
        className={INK_BLOB}
      />
      <InkPaper d="M115 68L161 37 205 67" />
      <InkPaper d="M127 42l67-3 2 56-71 2z" />
      <circle cx="145" cy="56" r="6" />
      <path
        d="M151 56q14-1 27 0M172 56v6M165 56v5M136 74q22-1 46 0M136 83q15 0 30 0"
        strokeWidth={1.5}
      />
      <InkPaper d="M113 68l47 32 47-33-2 52-90 2z" />
      <path d="M114 119l40-27M206 118l-40-26" strokeWidth={1.5} />
      <path d="M226 44l11-7M230 60h13M94 44l-10-7M90 60h-12" />
      <path d="M244 100v8M240 104h8M74 92v6M71 95h6" strokeWidth={1.5} />
    </InkScene>
  )
}
