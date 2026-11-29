import type { ComponentProps } from "react"

import { INK_BLOB, InkPaper, InkScene } from "./password-reset-ink-parts"

// Copyright (c) 2026 AuthUI · shared file f6928198 · MIT License · https://authui.pro/license

/** An inked still life: a potted sprout, a tilted envelope and a key on one line, a yellow sun. */
export function ResetStepsInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene width={320} height={162} viewBox="20 26 320 162" className={className} {...props}>
      <circle cx="262" cy="66" r="36" className={INK_BLOB} />
      <InkPaper d="M88 112c-14-18-30-22-40-20 4 14 18 24 40 20zM90 104c6-22 20-32 34-32-2 16-14 30-34 32zM88 140V100" />
      <InkPaper d="M66 182l-6-38h56l-6 38z" />
      <path d="M62 156h52" strokeWidth={1.5} />
      <g transform="rotate(-8 186 148)">
        <InkPaper d="M140 118l92-1 1 62-92 1z" />
        <path d="M141 119l46 32 46-34" />
        <path d="M142 179l34-26M232 178l-34-26" strokeWidth={1.5} />
      </g>
      <circle cx="268" cy="168" r="10" />
      <InkPaper d="M278 168a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z" />
      <path d="M294 168q14-1 28 0M316 168v7M309 168v5" />
      <path d="M24 184q156-6 312 0" />
      <path d="M180 48v8M176 52h8M124 36v6M121 39h6" strokeWidth={1.5} />
    </InkScene>
  )
}
