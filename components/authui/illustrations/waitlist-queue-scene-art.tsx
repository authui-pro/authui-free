import type { ComponentProps } from "react"

import { AI_TINT, AiArtSvg, Glint, OK_PAINT, SolidRect } from "./ai-agents-b-parts"

// Copyright (c) 2026 AuthUI · shared file 14c2d7be · MIT License · https://authui.pro/license

/**
 * Product scene: a queue of pills, #1,379 and #1,380 above a violet "#1,381" with the spark,
 * and a pale envelope with a green tick beside it: you're on the waitlist, we'll email you.
 */
export function WaitlistQueueSceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <AiArtSvg box={[10, 6, 190, 118]} scale={1.45} className={className} {...props}>
      <g opacity="0.7">
        <SolidRect x="34" y="14" width="96" height="26" rx="13" className="stroke-border" />
        <text x="50" y="31" fontSize="12" className="fill-muted-foreground">
          #1,379
        </text>
      </g>
      <SolidRect x="28" y="48" width="108" height="28" rx="14" className="stroke-border" />
      <text x="46" y="66" fontSize="12" className="fill-muted-foreground">
        #1,380
      </text>
      <rect
        x="20"
        y="84"
        width="124"
        height="32"
        rx="16"
        strokeWidth="1.5"
        className={`${AI_TINT.soft} ${AI_TINT.stroke}`}
      />
      <circle cx="40" cy="100" r="8" className={AI_TINT.fill} />
      <Glint x={40} y={100} r={5} className="fill-background" />
      <text x="56" y="105" fontSize="14" fontWeight="700" className="fill-foreground">
        #1,381
      </text>
      <g transform="rotate(-8 166 70)">
        <rect
          x="140"
          y="52"
          width="48"
          height="34"
          rx="5"
          className="fill-[#fff4d6] stroke-[#f3d98c] dark:fill-[#3d3420] dark:stroke-[#6b5a2a]"
        />
        <path
          d="M141 54L164 72L187 54"
          strokeWidth="1.5"
          className="stroke-[#f3d98c] dark:stroke-[#6b5a2a]"
        />
      </g>
      <circle cx="182" cy="44" r="10" className={OK_PAINT.fill} />
      <path
        d="M177 44l3.5 3.5 6.5-7"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-background"
      />
    </AiArtSvg>
  )
}
