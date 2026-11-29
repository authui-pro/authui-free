import type { ComponentProps } from "react"

import {
  ON_FILL,
  ON_STROKE,
  TONE_FILL,
  TONE_STROKE,
  TonalScene,
} from "./password-reset-tonal-parts"

// Copyright (c) 2026 AuthUI · shared file 16b4794a · MIT License · https://authui.pro/license

/** Tonal: a key behind a round "no" sign on a soft red rounded square, with a few dots. */
export function KeyBlockedTonalArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TonalScene width={260} height={128} className={className} {...props}>
      <rect
        x="74"
        y="12"
        width="112"
        height="104"
        rx="38"
        transform="rotate(-6 130 64)"
        className={TONE_FILL[4]}
      />
      <circle cx="52" cy="30" r="8" className={TONE_FILL[1]} />
      <circle cx="214" cy="104" r="6" className={TONE_FILL[5]} />
      <circle cx="58" cy="102" r="4" className={ON_FILL[4]} />
      <path d="M212 14q2 8 10 10-8 2-10 10-2-8-10-10 8-2 10-10z" className={ON_FILL[1]} />
      <g transform="rotate(-45 132 64)">
        <circle cx="110" cy="64" r="11" strokeWidth={7} className={ON_STROKE[4]} />
        <rect x="119" y="59" width="38" height="10" rx="3" className={ON_FILL[4]} />
        <rect x="141" y="65" width="6" height="11" rx="2.5" className={ON_FILL[4]} />
        <rect x="150" y="65" width="6" height="8" rx="2.5" className={ON_FILL[4]} />
      </g>
      <circle cx="132" cy="64" r="40" strokeWidth={7} className={ON_STROKE[4]} />
      <path d="M104 36L160 92" strokeWidth={15} className={TONE_STROKE[4]} />
      <path d="M104 36L160 92" strokeWidth={7} className={ON_STROKE[4]} />
    </TonalScene>
  )
}
