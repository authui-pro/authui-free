import type { ComponentProps } from "react"

import { INK_BLOB, InkPaper, InkScene } from "./password-reset-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 90fed5b2 · MIT License · https://authui.pro/license

/** An inked signpost with two arrow boards pointing apart, on a yellow blob. */
export function LinksSignpostInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene width={240} height={128} viewBox="40 20 240 128" className={className} {...props}>
      <path
        d="M128 48C146 22 214 26 224 58C234 92 208 126 170 124C132 122 110 78 128 48Z"
        className={INK_BLOB}
      />
      <InkPaper d="M157 40C157 70 156 110 157 138L164 138C165 110 164 70 164 40Z" />
      <InkPaper d="M164 50L214 49C220 55 226 59 230 62C226 66 220 70 214 75L164 75Z" />
      <InkPaper d="M157 84L108 85C102 90 96 94 92 97C96 101 102 105 108 110L157 109Z" />
      <path d="M176 62H206M112 97H142" />
      <path d="M118 140C140 137 180 139 204 141" />
      <path d="M236 36L244 28M240 46L251 44M88 58L80 52M84 70L74 72" />
      <circle cx="226" cy="118" r="9" className={`${INK_BLOB} opacity-55`} />
    </InkScene>
  )
}
