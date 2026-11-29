import type { ComponentProps } from "react"

import {
  ON_FILL,
  ON_STROKE,
  SURFACE_FILL,
  TONE_FILL,
  TonalScene,
} from "./password-reset-tonal-parts"

// Copyright (c) 2026 AuthUI · shared file fff989a7 · MIT License · https://authui.pro/license

/** Tonal: a sand bucket with a spade on a peach rounded square, a "Test mode" pill under it. */
export function SandboxBucketTonalArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TonalScene width={280} height={148} className={className} {...props}>
      <circle cx="47" cy="33" r="11" className={TONE_FILL[2]} />
      <rect
        x="220"
        y="30"
        width="18"
        height="18"
        rx="5"
        transform="rotate(20 229 39)"
        className={TONE_FILL[1]}
      />
      <path
        d="M55 112.5L62.5 125H47.5Z"
        strokeWidth={2}
        className={`${TONE_FILL[1]} stroke-[#ebe0ff] dark:stroke-[#3a2f5a]`}
      />
      <g transform="translate(70 0)">
        <rect
          x="16"
          y="6"
          width="108"
          height="108"
          rx="34"
          transform="rotate(-6 70 60)"
          className={TONE_FILL[5]}
        />
        <path d="M40 62C38 30 102 30 100 62" strokeWidth={5} className={ON_STROKE[5]} />
        <path d="M42 60C50 42 62 38 72 42C84 38 94 44 98 60Z" className={SURFACE_FILL} />
        <path d="M80 50L100 22" strokeWidth={5} className={ON_STROKE[5]} />
        <path d="M96 16C100 9 109 8 112 12C115 16 111 23 104 26Z" className={ON_FILL[5]} />
        <path
          d="M36 58H104C106 58 107 60 106.6 62L96 106C95.4 108.6 93 110 90.4 110H49.6C47 110 44.6 108.6 44 106L33.4 62C33 60 34 58 36 58Z"
          className={ON_FILL[5]}
        />
        <path d="M37.5 74H102.5L101 81H39Z" className={TONE_FILL[5]} />
        <circle cx="28" cy="96" r="4" className={ON_FILL[5]} />
        <circle cx="116" cy="90" r="3" className={ON_FILL[5]} />
      </g>
      <rect
        x="98"
        y="112"
        width="84"
        height="28"
        rx="14"
        strokeWidth={3}
        className={`${ON_FILL[5]} stroke-card`}
      />
      <text x="140" y="130" textAnchor="middle" className={`${TONE_FILL[5]} text-xs font-semibold`}>
        Test mode
      </text>
    </TonalScene>
  )
}
