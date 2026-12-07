import type { ComponentProps } from "react"

import {
  ON_FILL,
  ON_STROKE,
  SURFACE_STROKE,
  TONE_FILL,
  TONE_STROKE,
  TonalScene,
} from "./password-reset-tonal-parts"

// Copyright (c) 2026 AuthUI · shared file c4e6120f · MIT License · https://authui.pro/license

/** Tonal: two people on a deep amber tile with a pink cross disc: no seat left to join. */
export function NoFreeSeatsTonalArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TonalScene width={232} height={144} viewBox="0 0 200 124" className={className} {...props}>
      <rect x="40" y="6" width="120" height="112" rx="40" className={TONE_FILL[5]} />
      <rect x="62" y="30" width="76" height="64" rx="16" className={ON_FILL[5]} />
      <g transform="translate(82 44) scale(1.5)" strokeWidth={2.27} className={TONE_STROKE[5]}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </g>
      <circle
        cx="146"
        cy="92"
        r="17"
        strokeWidth={5}
        className={`${TONE_FILL[2]} ${SURFACE_STROKE}`}
      />
      <path d="M140 86l12 12M152 86l-12 12" strokeWidth={4.5} className={ON_STROKE[2]} />
      <circle cx="30" cy="38" r="8" className={TONE_FILL[2]} />
      <circle cx="176" cy="26" r="6" className={TONE_FILL[5]} />
      <circle cx="50" cy="106" r="4" className={ON_FILL[5]} />
    </TonalScene>
  )
}
