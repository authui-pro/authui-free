import type { ComponentProps } from "react"

import { ON_FILL, TONE_FILL, TONE_STROKE, TonalScene } from "./password-reset-tonal-parts"

// Copyright (c) 2026 AuthUI · shared file 940c8156 · MIT License · https://authui.pro/license

const BAR = "fill-[#a9dfbd] dark:fill-[#2a5e3c]"

/** Tonal: a mint squircle over a lavender one, three ticked rows on it, a few shapes around. */
export function ChecklistDoneTonalArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TonalScene width={240} height={160} className={className} {...props}>
      <rect
        x="70"
        y="22"
        width="118"
        height="118"
        rx="30"
        transform="rotate(9 129 81)"
        className={TONE_FILL[1]}
      />
      <rect x="62" y="22" width="116" height="116" rx="28" className={TONE_FILL[3]} />
      {[52, 80, 108].map((y, index) => (
        <g key={y}>
          <circle cx="92" cy={y} r="12" className={ON_FILL[3]} />
          <path
            d={`M86.5 ${String(y + 0.5)} L90.5 ${String(y + 4.5)} L97.5 ${String(y - 3.5)}`}
            strokeWidth={3.6}
            className={TONE_STROKE[3]}
          />
          <rect x="112" y={y - 5} width={[46, 36, 42][index]} height="10" rx="5" className={BAR} />
        </g>
      ))}
      <circle cx="196" cy="34" r="9" className={TONE_FILL[2]} />
      <path
        d="M40 108 Q40 118 50 118 Q40 118 40 128 Q40 118 30 118 Q40 118 40 108 Z"
        className={TONE_FILL[5]}
      />
      <circle cx="204" cy="126" r="5" className={TONE_FILL[1]} />
      <circle cx="44" cy="40" r="4" className={TONE_FILL[1]} />
    </TonalScene>
  )
}
