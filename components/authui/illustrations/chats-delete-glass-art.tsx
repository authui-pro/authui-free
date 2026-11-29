import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { AI_TINT_FILL, TrustGlassScene } from "./ai-trust-a-parts"

// Copyright (c) 2026 AuthUI · shared file 86b96117 · MIT License · https://authui.pro/license

const BACK =
  "M44 18H110A10 10 0 0 1 120 28V58A10 10 0 0 1 110 68H64L54 78V68H44A10 10 0 0 1 34 58V28A10 10 0 0 1 44 18Z"
const FRONT =
  "M72 38H138A10 10 0 0 1 148 48V82A10 10 0 0 1 138 92H92L82 102V92H72A10 10 0 0 1 62 82V48A10 10 0 0 1 72 38Z"

/** Glass: two indigo chat bubbles, a white trash can on the front one and a frosted “5 chats” chip. */
export function ChatsDeleteGlassArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TrustGlassScene
      glow={{ cx: 100, cy: 62, rx: 84, ry: 52 }}
      className={cn("[&_svg]:overflow-visible", className)}
      {...props}
    >
      {(id) => (
        <>
          <path d={BACK} fill={`url(#${id}-a)`} opacity="0.55" />
          <path d={FRONT} fill={`url(#${id}-a)`} />
          <path d={FRONT} fill={`url(#${id}-w)`} stroke="#fff" strokeOpacity="0.5" />
          <g
            transform="translate(89 49) scale(1.33)"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
          </g>
          <rect
            x="126"
            y="92"
            width="66"
            height="28"
            rx="14"
            className="fill-white/80 stroke-[#786ec8]/25 drop-shadow-[0_6px_10px_rgb(60_40_160/0.12)] dark:fill-[#303044]/85 dark:stroke-white/18"
          />
          <text
            x="159"
            y="111"
            textAnchor="middle"
            className="fill-foreground text-[13px] font-semibold"
          >
            5 chats
          </text>
          <path
            d="M170 14Q170 24 180 24Q170 24 170 34Q170 24 160 24Q170 24 170 14Z"
            opacity="0.8"
            className={AI_TINT_FILL}
          />
        </>
      )}
    </TrustGlassScene>
  )
}
