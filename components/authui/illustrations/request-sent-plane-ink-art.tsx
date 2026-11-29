import type { ComponentProps } from "react"

import { INK_BLOB, InkPaper, InkScene } from "./password-reset-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 96d514f2 · MIT License · https://authui.pro/license

/** An inked paper plane leaving an open envelope on a yellow blob, a dotted trail behind it. */
export function RequestSentPlaneInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene width={230} height={140} className={className} {...props}>
      <path d="M56 64c14-26 66-34 96-18s34 54 12 70-74 20-98 4-24-34-10-56z" className={INK_BLOB} />
      <rect x="44" y="58" width="104" height="66" rx="6" className="fill-background stroke-none" />
      <rect x="44" y="58" width="104" height="66" rx="6" className="fill-card" />
      <path d="M46 62 L96 96 L146 62" />
      <path d="M46 122 L82 90 M146 122 L110 90" />
      <path d="M104 52 C112 34 126 30 138 34" strokeWidth={2} strokeDasharray="2 6" />
      <InkPaper d="M146 36 L206 12 L190 66 L172 50 Z" />
      <path d="M206 12 L172 50 L170 64 L180 56" />
      <path d="M196 82 l10 4 M188 92 l8 8 M214 70 l10 -2" />
      <path d="M24 44 l8 4 M20 58 h9" />
    </InkScene>
  )
}
