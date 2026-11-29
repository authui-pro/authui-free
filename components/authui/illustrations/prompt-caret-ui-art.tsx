import { useId, type ComponentProps } from "react"

import { AI_TINT, AiArtSvg, Glint, SolidRect } from "./ai-agents-b-parts"

// Copyright (c) 2026 AuthUI · shared file f7a360b6 · MIT License · https://authui.pro/license

/**
 * UI fragments: a round "Ask anything" prompt bar with a blue-to-violet spark button, a violet
 * caret and a send arrow, on a soft violet glow: the assistant waiting for a question.
 */
export function PromptCaretUiArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  return (
    <AiArtSvg box={[8, 14, 206, 98]} scale={1.3} className={className} {...props}>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop
            offset="0"
            stopColor="currentColor"
            className="text-[#4f7cff] dark:text-[#5b7fff]"
          />
          <stop offset="1" stopColor="currentColor" className={AI_TINT.text} />
        </linearGradient>
        <filter id={`${id}-b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>
      <ellipse
        cx="110"
        cy="62"
        rx="70"
        ry="24"
        opacity="0.3"
        filter={`url(#${id}-b)`}
        className={AI_TINT.fill}
      />
      <SolidRect
        x="14"
        y="40"
        width="192"
        height="44"
        rx="22"
        strokeWidth="1.5"
        className="stroke-foreground/16 dark:stroke-white/26"
      />
      <circle cx="38" cy="62" r="13" fill={`url(#${id}-g)`} />
      <Glint x={38} y={62} r={8} className="fill-white" />
      <text x="60" y="66.5" fontSize="13" className="fill-muted-foreground">
        Ask anything
      </text>
      <rect x="140" y="52" width="2" height="20" rx="1" className={AI_TINT.fill} />
      <circle
        cx="186"
        cy="62"
        r="11"
        className="fill-muted stroke-foreground/16 dark:stroke-white/26"
      />
      <path
        d="M186 67V57M181.5 61.5 186 57 190.5 61.5"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-muted-foreground"
      />
      <Glint x={178} y={28} r={6} />
      <Glint x={30} y={100} r={4} opacity="0.6" />
    </AiArtSvg>
  )
}
