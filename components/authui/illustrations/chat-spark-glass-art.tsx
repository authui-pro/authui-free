import { useId, type ComponentProps } from "react"

import { AI_FILL, AiGlassDefs, AiScene } from "./ai-agents-a-parts"

// Copyright (c) 2026 AuthUI · shared file 90d2f91e · MIT License · https://authui.pro/license

/** Frosted side bubbles: white glass in light, a smoky slate in dark. */
const FROST = "fill-white/70 stroke-[#14161a]/10 dark:fill-[#343844]/80 dark:stroke-white/14"
const LINE = "fill-[#14161a]/16 dark:fill-white/26"

/**
 * Glass: a blue-to-violet chat bubble with a white spark between two tilted frosted bubbles, a
 * soft glow behind: meet the assistant.
 */
export function ChatSparkGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  return (
    <AiScene box={[0, 0, 200, 120]} className={className} {...props}>
      <AiGlassDefs id={id} />
      <ellipse cx="100" cy="62" rx="70" ry="52" fill={`url(#${id}-r)`} />
      <g transform="rotate(-8 40 66)">
        <rect x="12" y="44" width="56" height="40" rx="12" className={FROST} />
        <rect x="22" y="56" width="30" height="5" rx="2.5" className={LINE} />
        <rect x="22" y="67" width="20" height="5" rx="2.5" className={LINE} />
      </g>
      <g transform="rotate(7 162 56)">
        <rect x="134" y="36" width="56" height="40" rx="12" className={FROST} />
        <rect x="144" y="48" width="34" height="5" rx="2.5" className={LINE} />
        <rect x="144" y="59" width="24" height="5" rx="2.5" className={LINE} />
      </g>
      <path
        d="M72 26H128A16 16 0 0 1 144 42V76A16 16 0 0 1 128 92H96L80 106V92H72A16 16 0 0 1 56 76V42A16 16 0 0 1 72 26Z"
        fill={`url(#${id}-g)`}
      />
      <path d="M72 27H128A15 15 0 0 1 143 42V56H57V42A15 15 0 0 1 72 27Z" fill={`url(#${id}-s)`} />
      <path d="M100 42Q100 59 117 59Q100 59 100 76Q100 59 83 59Q100 59 100 42Z" fill="#fff" />
      <path
        d="M124 38Q124 43 129 43Q124 43 124 48Q124 43 119 43Q124 43 124 38Z"
        fill="#fff"
        opacity="0.85"
      />
      <path
        d="M166 16Q166 22 172 22Q166 22 166 28Q166 22 160 22Q166 22 166 16Z"
        className={AI_FILL}
      />
    </AiScene>
  )
}
