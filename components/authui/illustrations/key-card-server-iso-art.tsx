import type { ComponentProps } from "react"

import { Face, ISO_ACC_STROKE, ISO_FILL, ISO_WIN, SsoIsoScene } from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file 0e379ac5 · MIT License · https://authui.pro/license

/**
 * Isometric: an orange key card standing in the slot of a periwinkle server block on a grey slab,
 * a flask badge with a dashed line to it: the first key, in test mode.
 */
export function KeyCardServerIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SsoIsoScene box={[20, 22, 260, 160]} className={className} {...props}>
      <Face tone="gl" points="50,120 150,170 150,176 50,126" />
      <Face tone="gr" points="150,170 250,120 250,126 150,176" />
      <Face tone="gt" points="150,70 250,120 150,170 50,120" />
      <Face tone="l" points="100,80 150,105 150,150 100,125" />
      <Face tone="r" points="150,105 200,80 200,125 150,150" />
      <Face tone="top" points="150,55 200,80 150,105 100,80" />
      <polygon points="108,96 142,113 142,118 108,101" className={ISO_WIN} />
      <polygon points="108,108 142,125 142,130 108,113" className={ISO_WIN} />
      <circle cx="186" cy="96" r="2.5" className={ISO_WIN} />
      <circle cx="186" cy="108" r="2.5" className={ISO_WIN} />
      <polygon points="134,78 166,94 170,92 138,76" className={ISO_FILL.r} />
      <Face tone="al" points="134,78 166,94 166,58 134,42" />
      <Face tone="ar" points="166,94 170,92 170,56 166,58" />
      <Face tone="at" points="134,42 166,58 170,56 138,40" />
      <circle cx="146" cy="58" r="5" className={ISO_FILL.at} />
      <path
        d="M151 61 L160 65.5 M156 63.5 L156 68"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="stroke-[#ffd9a8] dark:stroke-[#b77a3a]"
      />
      <path
        d="M206 60 L186 72"
        strokeWidth="1.5"
        strokeDasharray="3 4"
        strokeLinecap="round"
        className={ISO_ACC_STROKE}
      />
      <circle cx="222" cy="52" r="17" className="fill-card stroke-border" />
      <g
        transform="translate(213 43) scale(0.75)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={ISO_ACC_STROKE}
      >
        <path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" />
        <path d="M6.453 15h11.094" />
        <path d="M8.5 2h7" />
      </g>
    </SsoIsoScene>
  )
}
