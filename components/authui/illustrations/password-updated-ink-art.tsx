import type { ComponentProps } from "react"

import { INK_BLOB, InkPaper, InkScene } from "./password-reset-ink-parts"

// Copyright (c) 2026 AuthUI · shared file ff3dafc5 · MIT License · https://authui.pro/license

/** An inked padlock with a check on it and a few burst lines, on a yellow blob. */
export function PasswordUpdatedInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene className={className} {...props}>
      <path
        d="M126 44c22-20 76-18 94 4 18 22 8 64-24 72-32 8-78 4-88-20-8-20 0-42 18-56z"
        className={INK_BLOB}
      />
      <path d="M142 64V50c0-19 36-19 36 0v14" />
      <InkPaper d="M129 64q31-3 62 0l-1 46q-30 3-60 0z" />
      <path d="M146 87l9 9 18-20" strokeWidth={3} />
      <path d="M110 46l-9-7M104 70H92M210 46l9-7M216 70h12M114 108l-8 6M206 108l8 6" />
    </InkScene>
  )
}
