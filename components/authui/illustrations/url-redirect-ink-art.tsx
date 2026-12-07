import type { ComponentProps } from "react"

import { InkScene } from "./password-reset-ink-parts"
import { TEAM_INK_BLOB, TEAM_INK_BLOB_SOFT, TeamInkPath } from "./teams-ink-b-parts"

// Copyright (c) 2026 AuthUI · shared file 1e3f5bdd · MIT License · https://authui.pro/license

/** Two inked address bars on a yellow blob: the old one struck through, an arrow to the new one. */
export function UrlRedirectInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene width={200} height={120} className={className} {...props}>
      <path
        d="M120 12C146 6 178 22 182 50C186 80 160 104 132 104C108 104 92 86 94 60C96 36 100 16 120 12Z"
        className={TEAM_INK_BLOB}
      />
      <path
        d="M20 86C24 78 36 78 38 86C40 94 32 98 26 96C21 94 18 91 20 86Z"
        className={TEAM_INK_BLOB_SOFT}
      />
      <TeamInkPath d="M16 18H128A10 10 0 0 1 138 28V38A10 10 0 0 1 128 48H16A10 10 0 0 1 6 38V28A10 10 0 0 1 16 18Z" />
      <path d="M20 33H38M48 33H112" strokeOpacity={0.45} />
      <path d="M44 26L116 40" />
      <TeamInkPath d="M60 74H182A10 10 0 0 1 192 84V94A10 10 0 0 1 182 104H60A10 10 0 0 1 50 94V84A10 10 0 0 1 60 74Z" />
      <path d="M64 89h6M76 89H150" strokeOpacity={0.45} />
      <path d="M160 85l6 6 10-10" />
      <path d="M146 50C152 60 148 66 136 70M134 62l2 8 8-1" />
      <path d="M152 12l6-6M160 20l9-1" strokeWidth={1.8} />
    </InkScene>
  )
}
