import type { ComponentProps } from "react"

import { Face, ISO_ACC_STROKE, SsoIsoScene } from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file 9b2f12fe · MIT License · https://authui.pro/license

/** Isometric: a periwinkle gift box with an orange ribbon and bow, a tag badge above it. */
export function GiftBoxIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SsoIsoScene box={[8, 10, 200, 180]} className={className} {...props}>
      <Face tone="gl" points="15.3,126 119.2,186 119.2,180 15.3,120" />
      <Face tone="gr" points="198.9,140 119.2,186 119.2,180 198.9,134" />
      <Face tone="gt" points="95,74 198.9,134 119.2,180 15.3,120" />
      <polygon
        points="167.7,124 185.1,134 167.7,144 150.4,134"
        strokeWidth="1.2"
        strokeDasharray="3 3"
        className="stroke-[#9fb0f5] dark:stroke-[#5b6aa8]"
      />
      <Face tone="l" points="60.4,130 101.9,154 101.9,118 60.4,94" />
      <Face tone="r" points="143.5,130 101.9,154 101.9,118 143.5,94" />
      <Face tone="l" points="55.2,94 101.9,121 101.9,111 55.2,84" />
      <Face tone="r" points="148.7,94 101.9,121 101.9,111 148.7,84" />
      <Face tone="top" points="101.9,57 148.7,84 101.9,111 55.2,84" />
      <Face tone="al" points="77.7,140 84.6,144 84.6,108 77.7,104" />
      <Face tone="ar" points="126.2,140 119.2,144 119.2,108 126.2,104" />
      <Face tone="al" points="75.1,105.5 82,109.5 82,99.5 75.1,95.5" />
      <Face tone="ar" points="128.8,105.5 121.8,109.5 121.8,99.5 128.8,95.5" />
      <Face tone="at" points="121.8,68.5 128.8,72.5 82,99.5 75.1,95.5" />
      <Face tone="at" points="82,68.5 128.8,95.5 121.8,99.5 75.1,72.5" />
      <path
        d="M101.9 84 C79.9 64 75.9 82 89.9 86 Z"
        strokeWidth="1"
        strokeLinejoin="round"
        className="fill-[#f4b36c] stroke-[#3c50aa2e] dark:fill-[#8c5726] dark:stroke-white/8"
      />
      <path
        d="M101.9 84 C123.9 64 127.9 82 113.9 86 Z"
        strokeWidth="1"
        strokeLinejoin="round"
        className="fill-[#e08f3f] stroke-[#3c50aa2e] dark:fill-[#6e4219] dark:stroke-white/8"
      />
      <ellipse
        cx="101.9"
        cy="84"
        rx="5"
        ry="3.5"
        strokeWidth="1"
        className="fill-[#ffd9a8] stroke-[#3c50aa2e] dark:fill-[#b77a3a] dark:stroke-white/8"
      />
      <path d="M101.9 78 V50" strokeWidth="1.5" strokeDasharray="3 3" className="stroke-border" />
      <circle cx="101.9" cy="32" r="18" className="fill-background stroke-border" />
      <g
        transform="translate(92.9 23) scale(0.75)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`fill-none ${ISO_ACC_STROKE}`}
      >
        <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
        <circle cx="7.5" cy="7.5" r="1" />
      </g>
    </SsoIsoScene>
  )
}
