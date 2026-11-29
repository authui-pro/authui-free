import type { ComponentProps } from "react"

import { AI_FILL, AI_TINT_FILL, AiScene } from "./ai-agents-a-parts"

// Copyright (c) 2026 AuthUI · shared file 8eb440c8 · MIT License · https://authui.pro/license

/** The window behind the ticket and the ticket's warm paper. */
const W = {
  sheet: "fill-white stroke-[#dfe2e8] dark:fill-[#1f2228] dark:stroke-[#343842]",
  bar: "fill-[#f4f5f8] dark:fill-[#262a31]",
  line: "fill-[#dfe2e8] dark:fill-[#343842]",
  ticket: "fill-[#fff4d6] stroke-[#f3d98c] dark:fill-[#3d3420] dark:stroke-[#6b5a2a]",
  stub: "stroke-[#f3d98c] dark:stroke-[#6b5a2a]",
  stubFill: "fill-[#f3d98c] dark:fill-[#6b5a2a]",
}

/**
 * A window with a violet spark tile and skeleton lines rising from the bottom, a tilted "Beta
 * invite" ticket with a perforated stub laid over it: you are invited to the AI beta.
 */
export function BetaInviteSceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <AiScene box={[10, 4, 240, 128]} className={className} {...props}>
      <path d="M52 20H208A12 12 0 0 1 220 32V132H40V32A12 12 0 0 1 52 20Z" className={W.sheet} />
      <path
        d="M52 20.5H208A11.5 11.5 0 0 1 219.5 32V42H40.5V32A11.5 11.5 0 0 1 52 20.5Z"
        className={W.bar}
      />
      <circle cx="54" cy="31" r="3" className={W.line} />
      <circle cx="64" cy="31" r="3" className={W.line} />
      <circle cx="74" cy="31" r="3" className={W.line} />
      <rect x="56" y="56" width="28" height="28" rx="8" className={AI_FILL} />
      <path d="M70 61Q70 70 79 70Q70 70 70 79Q70 70 61 70Q70 70 70 61Z" className="fill-card" />
      <rect x="94" y="60" width="64" height="7" rx="3.5" className={W.line} />
      <rect x="94" y="73" width="44" height="7" rx="3.5" className={W.line} />
      <g transform="translate(0 -8) rotate(-6 170 102)">
        <path
          d="M120 84H220A8 8 0 0 1 228 92V100A6 6 0 0 0 228 112V120A8 8 0 0 1 220 128H120A8 8 0 0 1 112 120V112A6 6 0 0 0 112 100V92A8 8 0 0 1 120 84Z"
          className={W.ticket}
        />
        <path d="M196 88V124" strokeDasharray="3 4" strokeWidth="1.5" className={W.stub} />
        <text x="126" y="103" className="fill-foreground text-xs font-semibold">
          Beta invite
        </text>
        <rect x="126" y="111" width="50" height="6" rx="3" className={W.stubFill} />
        <circle cx="212" cy="106" r="9" className={AI_TINT_FILL} />
        <path
          d="M212 100Q212 106 218 106Q212 106 212 112Q212 106 206 106Q212 106 212 100Z"
          className={AI_FILL}
        />
      </g>
      <path
        d="M30 60Q30 66 36 66Q30 66 30 72Q30 66 24 66Q30 66 30 60Z"
        opacity="0.6"
        className={AI_FILL}
      />
    </AiScene>
  )
}
