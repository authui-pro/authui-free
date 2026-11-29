import type { ComponentProps } from "react"

import { BAD_PAINT, SolidCircle } from "./ai-agents-b-parts"
import { Face, ISO_FILL, SsoIsoScene } from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file 9465c041 · MIT License · https://authui.pro/license

/** A sheet of paper standing in or lifted out of the drawer, with the drawer's edge line. */
const PAPER = "fill-white stroke-[#3c50aa2e] dark:fill-[#6a74b0] dark:stroke-white/8"
/** The drawer's blue as a line (text on a page, the dashed lift path). */
const BLUE_LINE = "stroke-[#9fb0f5] dark:stroke-[#8ea4ff]"

/**
 * Isometric: a periwinkle knowledge drawer on a grey slab, a page lifted out of it along a dashed
 * arc, and a red minus badge above it: a source taken out of the assistant's knowledge.
 */
export function SourceRemoveIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SsoIsoScene box={[0.5, 8, 219, 140]} className={className} {...props}>
      <Face tone="gt" points="110,60 190,100 110,140 30,100" />
      <Face tone="gl" points="30,106 110,146 110,140 30,100" />
      <Face tone="gr" points="110,146 190,106 190,100 110,140" />
      <Face tone="r" points="110,64 140,79 110,94 80,79" />
      <Face tone="l" points="84,79 110,66 136,79 110,92" />
      <polygon points="98,82 122,70 122,52 98,64" strokeLinejoin="round" className={PAPER} />
      <Face tone="l" points="80,79 110,94 110,124 80,109" />
      <Face tone="r" points="110,94 140,79 140,109 110,124" />
      <polygon points="126,58 150,46 150,22 126,34" strokeLinejoin="round" className={PAPER} />
      <polygon points="130.8,31.6 138,28 138,23 130.8,26.6" className={ISO_FILL.ar} />
      <path
        d="M131 44L145 37M131 50L141 45"
        strokeWidth="2"
        strokeLinecap="round"
        className={BLUE_LINE}
      />
      <path d="M114 66q2-16 10-22" strokeWidth="1.5" strokeDasharray="3 3" className={BLUE_LINE} />
      <SolidCircle cx="160" cy="24" r="12" className="stroke-border" />
      <path d="M155 24h10" strokeWidth="2.6" strokeLinecap="round" className={BAD_PAINT.stroke} />
    </SsoIsoScene>
  )
}
