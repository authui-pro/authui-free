import type { ComponentProps } from "react"

import { AiUsageArtSvg } from "./ai-usage-b-parts"

// Copyright (c) 2026 AuthUI · shared file 79a5d22c · MIT License · https://authui.pro/license

const BLOB = "fill-[#dcf5e6] dark:fill-[#173726]"
const INK = "fill-[#146c3c] dark:fill-[#7ee2a8]"
const INK_STROKE = "stroke-[#146c3c] dark:stroke-[#7ee2a8]"
const SHINE = "fill-[#dcf5e6]/55 dark:fill-[#173726]/55"
const MINT = "fill-[#b8e8cb] dark:fill-[#24563b]"
const PEACH = "fill-[#fbd9b0] dark:fill-[#a87a3c]"

/** Tonal: a stack of green credit bars on a mint blob, a peach plus badge above it. */
export function QuotaCreditsAddedTonalArt(props: ComponentProps<"div">) {
  return (
    <AiUsageArtSvg width={200} height={128} viewBox="0 0 200 128" {...props}>
      <path
        d="M100 8C124 2 146 16 150 34 170 40 176 62 166 78 172 98 156 118 134 116 122 128 96 128 84 118 62 124 42 110 42 90 26 78 30 50 48 42 52 22 76 10 100 8Z"
        className={BLOB}
      />
      <rect x="66" y="84" width="60" height="18" rx="9" className={INK} />
      <rect x="70" y="64" width="60" height="18" rx="9" className={INK} />
      <rect x="64" y="44" width="60" height="18" rx="9" className={INK} />
      <rect x="74" y="50" width="22" height="5" rx="2.5" className={SHINE} />
      <rect x="80" y="70" width="16" height="5" rx="2.5" className={SHINE} />
      <circle cx="136" cy="40" r="18" className={PEACH} />
      <path d="M136 31V49M127 40H145" strokeWidth="5" className={INK_STROKE} />
      <circle cx="46" cy="32" r="8" className={MINT} />
      <circle cx="160" cy="98" r="5" className={INK} />
    </AiUsageArtSvg>
  )
}
