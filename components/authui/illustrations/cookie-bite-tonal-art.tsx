import type { ComponentProps } from "react"

import { ON_FILL, TONE_FILL, TonalScene } from "./password-reset-tonal-parts"

// Copyright (c) 2026 AuthUI · shared file e460a031 · MIT License · https://authui.pro/license

/** A small amber cookie with a bite taken out of it, on a soft disc: the cookie banner. */
export function CookieBiteTonalArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TonalScene width={96} height={80} className={className} {...props}>
      <circle cx="48" cy="40" r="36" className={TONE_FILL[5]} />
      <circle cx="48" cy="40" r="24" className={ON_FILL[5]} />
      <circle cx="66" cy="24" r="10" className={TONE_FILL[5]} />
      <circle cx="39" cy="34" r="4" className={TONE_FILL[5]} />
      <circle cx="53" cy="48" r="4.5" className={TONE_FILL[5]} />
      <circle cx="36" cy="53" r="3" className={TONE_FILL[5]} />
      <circle cx="55" cy="32" r="2.5" className={TONE_FILL[5]} />
      <circle cx="12" cy="16" r="5" className={TONE_FILL[1]} />
      <circle cx="86" cy="64" r="3" className={ON_FILL[5]} />
      <path d="M82 6q1.5 6 7 7.5-5.5 1.5-7 7.5-1.5-6-7-7.5 5.5-1.5 7-7.5z" className={ON_FILL[1]} />
    </TonalScene>
  )
}
