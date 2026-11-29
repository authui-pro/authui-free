import type { ComponentProps } from "react"

import { INK_BLOB, InkPaper, InkScene } from "./password-reset-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 89a89bf0 · MIT License · https://authui.pro/license

/** An inked padlock with a stopwatch beside it and a row of crossed-out tries. */
export function TooManyTriesInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene className={className} {...props}>
      <path
        d="M126 44c22-20 76-18 94 4 18 22 8 64-24 72-32 8-78 4-88-20-8-20 0-42 18-56z"
        className={INK_BLOB}
      />
      <path d="M142 64V50c0-19 36-19 36 0v14" />
      <InkPaper d="M129 64q31-3 62 0l-1 46q-30 3-60 0z" />
      <circle cx="160" cy="82" r="5" />
      <path d="M160 87v9" />
      <InkPaper d="M197 50a17 17 0 1 0 34 0a17 17 0 1 0 -34 0z" />
      <path d="M214 33v-6M209 26h10M214 50l7-7M227 36l4-4" />
      <path
        d="M82 92l8 8M90 92l-8 8M98 92l8 8M106 92l-8 8M114 92l8 8M122 92l-8 8"
        strokeWidth={1.5}
      />
    </InkScene>
  )
}
