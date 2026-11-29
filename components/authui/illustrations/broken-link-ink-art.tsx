import type { ComponentProps } from "react"

import { INK_BLOB, InkPaper, InkScene } from "./password-reset-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 7eb4afda · MIT License · https://authui.pro/license

/** Two inked chain links pulled apart with a snap between them, on a yellow blob. */
export function BrokenLinkInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene width={228} height={128} viewBox="50 18 228 128" className={className} {...props}>
      <path
        d="M104 56C124 28 198 32 208 66C218 102 188 136 148 132C108 128 86 86 104 56Z"
        className={INK_BLOB}
      />
      <g transform="rotate(-28 164 82)">
        <InkPaper d="M100 66H140A16 16 0 0 1 140 98H100A16 16 0 0 1 100 66Z" />
        <rect x="97" y="76" width="44" height="12" rx="6" />
        <InkPaper d="M188 66H228A16 16 0 0 1 228 98H188A16 16 0 0 1 188 66Z" />
        <rect x="187" y="76" width="44" height="12" rx="6" />
      </g>
      <path d="M150 58L156 66M168 52L167 62M160 102L162 112M176 98L183 104" />
      <circle cx="236" cy="124" r="8" className={`${INK_BLOB} opacity-55`} />
    </InkScene>
  )
}
