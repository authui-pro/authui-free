import type { ComponentProps } from "react"

import { INK_BLOB, InkPaper, INK_TEXT, InkScene } from "./password-reset-ink-parts"

// Copyright (c) 2026 AuthUI · shared file eb2b9a1e · MIT License · https://authui.pro/license

/** An inked six-box code strip, half filled in, with a small envelope above it. */
export function ResetCodeInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene className={className} {...props}>
      <path
        d="M124 46c22-20 78-18 96 4 18 22 8 64-24 72-32 8-78 4-88-20-8-20-2-42 16-56z"
        className={INK_BLOB}
      />
      <InkPaper d="M190 30l40-2 1 28-41 1z" />
      <path d="M191 31l20 14 19-16" strokeWidth={1.5} />
      <InkPaper d="M82 54q78-3 156 0l-1 48q-77 3-154 0z" />
      <path
        d="M90 66h20v24h-20zM114 66h20v24h-20zM138 66h20v24h-20zM162 66h20v24h-20zM186 66h20v24h-20zM210 66h20v24h-20z"
        strokeWidth={1.5}
      />
      <g textAnchor="middle" fontSize={14} fontWeight={600} className={INK_TEXT}>
        <text x="100" y="83">
          4
        </text>
        <text x="124" y="83">
          8
        </text>
        <text x="148" y="83">
          2
        </text>
      </g>
      <path d="M172 71v14" />
      <path d="M94 40l-10-7M76 60h-10M244 70h12M242 88l10 6" />
      <path d="M66 108v8M62 112h8" strokeWidth={1.5} />
    </InkScene>
  )
}
