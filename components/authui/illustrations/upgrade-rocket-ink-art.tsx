import type { ComponentProps } from "react"

import { INK_BLOB, InkPaper, InkScene } from "./password-reset-ink-parts"

// Copyright (c) 2026 AuthUI · shared file dc6c9a9d · MIT License · https://authui.pro/license

/** An inked rocket taking off over a yellow blob, with speed lines behind it. */
export function UpgradeRocketInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene width={240} height={164} viewBox="0 0 220 150" className={className} {...props}>
      <path d="M70 40c22-18 66-16 86 6s16 62-8 78-66 14-84-6-16-60 6-78z" className={INK_BLOB} />
      <InkPaper d="M128 30c16-6 30-6 38-2 4 8 4 22-2 38l-30 30-36-36z" />
      <circle cx="140" cy="54" r="9" className="fill-card" />
      <InkPaper d="M98 60 78 62 66 78l22 4z" />
      <InkPaper d="M126 98l-2 20-16 12-4-22z" />
      <path d="M96 96c-10 2-16 8-20 22 14-4 20-10 22-20" />
      <path d="M44 126l14-14M30 112l10-10M58 140l10-10" />
      <path d="M176 26l8-6M182 40h10M168 14l2-9" />
    </InkScene>
  )
}
