import type { ComponentProps } from "react"

import { INK_BLOB, InkPaper, InkScene } from "./password-reset-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 7d95dd41 · MIT License · https://authui.pro/license

/** Two inked chain links pulled apart with a snap between them, on a yellow blob. */
export function LinkExpiredInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene className={className} {...props}>
      <path
        d="M122 48c22-20 78-18 96 4 18 22 8 64-24 72-32 8-78 4-88-20-8-20-2-42 16-56z"
        className={INK_BLOB}
      />
      <g transform="rotate(-22 160 75)">
        <InkPaper d="M112 62q-14 0-14 13t14 13h24q14 0 14-13t-14-13z" />
        <path d="M118 75h20" strokeWidth={1.5} />
        <InkPaper d="M184 62q-14 0-14 13t14 13h24q14 0 14-13t-14-13z" />
        <path d="M182 75h20" strokeWidth={1.5} />
      </g>
      <path d="M155 52l-3-10M147 56l-8-6M165 98l3 10M173 94l8 6" />
      <path d="M78 46v8M74 50h8M240 104v8M236 108h8" strokeWidth={1.5} />
    </InkScene>
  )
}
