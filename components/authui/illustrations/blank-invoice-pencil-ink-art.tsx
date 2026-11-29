import type { ComponentProps } from "react"

import { InkArtScene, OCHRE, PAPER } from "./two-factor-ink-parts"

// Copyright (c) 2026 AuthUI · shared file b8d1176b · MIT License · https://authui.pro/license

/** An inked blank invoice on an ochre block, a pencil across its corner and a few speed lines. */
export function BlankInvoicePencilInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkArtScene className={className} {...props}>
      <path d="M88 32h68l20 20v86H88z" className={OCHRE} />
      <path d="M78 22h68l20 20v86H78z" className={PAPER} />
      <path d="M146 22v20h20" />
      <path d="M92 40h14v14H92z" />
      <path d="M96 54v-6h6v6" strokeWidth={1.6} />
      <path d="M114 44h22" />
      <path d="M92 68h50M92 78h38M92 88h44" strokeWidth={1.6} />
      <path d="M92 104h18M118 104h4M130 104h22" strokeWidth={1.6} />
      <g transform="rotate(-42 176 106)">
        <path d="M153 105h44v12h-44z" className={OCHRE} />
        <path d="M150 100h44v12h-44z" className={PAPER} />
        <path d="M150 100l-12 6 12 6" className={PAPER} />
        <path d="M184 100v12" />
        <path d="M138 106h3" strokeWidth={3} />
      </g>
      <path d="M60 30l-7-5M56 44h-8M62 18l-3-7" />
      <circle cx="190" cy="40" r="7" className={OCHRE} />
    </InkArtScene>
  )
}
