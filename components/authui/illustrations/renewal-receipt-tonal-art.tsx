import type { ComponentProps } from "react"

import { ON_FILL, TONE_FILL, TONE_STROKE, TonalScene } from "./password-reset-tonal-parts"

// Copyright (c) 2026 AuthUI · shared file 41ee2690 · MIT License · https://authui.pro/license

/** Tonal: a lilac receipt with a renewal arrow on it, in a lilac squircle with three dots. */
export function RenewalReceiptTonalArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TonalScene width={160} height={128} className={className} {...props}>
      <path
        d="M80 8C116 8 140 14 146 36 152 58 152 70 146 92 140 114 116 120 80 120S20 114 14 92C8 70 8 58 14 36 20 14 44 8 80 8Z"
        className={TONE_FILL[1]}
      />
      <path
        d="M52 26a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v76l-7-5-7 5-7-5-7 5-7-5-7 5-7-5-7 5z"
        className={ON_FILL[1]}
      />
      <path d="M64 34h20M64 44h32" strokeWidth="5" className={TONE_STROKE[1]} />
      <g transform="translate(66 54) scale(1.15)" strokeWidth="3.6" className={TONE_STROKE[1]}>
        <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
        <path d="M8 16H3v5" />
      </g>
      <circle cx="134" cy="22" r="7" className={TONE_FILL[5]} />
      <circle cx="26" cy="104" r="5" className={ON_FILL[3]} />
      <circle cx="140" cy="106" r="8" className={TONE_FILL[3]} />
      <path d="M28 14q2 8 9 9-7 2-9 9-2-7-9-9 7-1 9-9z" className={ON_FILL[1]} />
    </TonalScene>
  )
}
