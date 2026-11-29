import type { ComponentProps } from "react"

import { ON_FILL, TONE_FILL, TonalScene } from "./password-reset-tonal-parts"

// Copyright (c) 2026 AuthUI · shared file fee64091 · MIT License · https://authui.pro/license

const BADGE =
  "M212 80A17 17 0 0 1 203.7 111A17 17 0 0 1 181 133.7A17 17 0 0 1 150 142A17 17 0 0 1 119 133.7A17 17 0 0 1 96.3 111A17 17 0 0 1 88 80A17 17 0 0 1 96.3 49A17 17 0 0 1 119 26.3A17 17 0 0 1 150 18A17 17 0 0 1 181 26.3A17 17 0 0 1 203.7 49A17 17 0 0 1 212 80Z"

/** Tonal: a rocket taking off on a scalloped lilac badge, a few dots and a sparkle. */
export function FirstRequestRocketTonalArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TonalScene width={176} height={165} viewBox="70 6 160 150" className={className} {...props}>
      <path d={BADGE} className={TONE_FILL[1]} />
      <circle cx="88" cy="30" r="8" className={TONE_FILL[2]} />
      <circle cx="214" cy="128" r="6" className={TONE_FILL[5]} />
      <circle cx="210" cy="36" r="3.5" className={ON_FILL[2]} />
      <path d="M84 126q0 7 7 7q-7 0-7 7q0-7-7-7q7 0 7-7Z" className={ON_FILL[1]} />
      <g transform="translate(150 80) rotate(45)">
        <path d="M-8 22Q0 46 8 22Z" className={ON_FILL[5]} />
        <path d="M-14 2L-27 22Q-27 25-24 25L-13 25Z" className={ON_FILL[1]} />
        <path d="M14 2L27 22Q27 25 24 25L13 25Z" className={ON_FILL[1]} />
        <path d="M0-42C15-30 17-8 15 24L-15 24C-17-8-15-30 0-42Z" className={ON_FILL[1]} />
        <circle cx="0" cy="-12" r="7.5" className={TONE_FILL[1]} />
        <rect x="-9" y="10" width="18" height="4" rx="2" className={TONE_FILL[1]} />
      </g>
    </TonalScene>
  )
}
