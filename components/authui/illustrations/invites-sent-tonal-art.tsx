import type { ComponentProps } from "react"

import { ON_FILL, TONE_FILL, TONE_STROKE, TonalScene } from "./password-reset-tonal-parts"

// Copyright (c) 2026 AuthUI · shared file 0a2cf6b2 · MIT License · https://authui.pro/license

/** Tonal: a yellow envelope with a green "sent" card tucked above it on a lilac square. */
export function InvitesSentTonalArt({ className, ...props }: ComponentProps<"div">) {
  const bar = "fill-[#a9dfbd] dark:fill-[#3d7a52]"
  return (
    <TonalScene width={240} height={150} className={className} {...props}>
      <rect x="54" y="14" width="132" height="122" rx="36" className={TONE_FILL[1]} />
      <g transform="rotate(-6 120 81)">
        <rect x="70" y="46" width="100" height="70" rx="12" className={TONE_FILL[5]} />
        <path d="M76 52L120 84L164 52L164 60L120 92L76 60Z" className={ON_FILL[5]} />
      </g>
      <rect
        x="128"
        y="30"
        width="62"
        height="44"
        rx="12"
        transform="rotate(8 159 52)"
        className={TONE_FILL[3]}
      />
      <circle cx="146" cy="52" r="9" className={ON_FILL[3]} />
      <path d="M141.5 52l3 3 6-6" strokeWidth={3} className={TONE_STROKE[3]} />
      <g transform="rotate(8 159 52)">
        <rect x="160" y="46" width="22" height="6" rx="3" className={bar} />
        <rect x="160" y="56" width="14" height="6" rx="3" className={bar} />
      </g>
      <circle cx="40" cy="40" r="8" className={TONE_FILL[2]} />
      <circle cx="204" cy="118" r="6" className={TONE_FILL[5]} />
      <path
        d="M200 14Q200 22 208 22Q200 22 200 30Q200 22 192 22Q200 22 200 14Z"
        className={TONE_FILL[2]}
      />
      <path
        d="M34 104Q34 111 41 111Q34 111 34 118Q34 111 27 111Q34 111 34 104Z"
        className={TONE_FILL[3]}
      />
    </TonalScene>
  )
}
