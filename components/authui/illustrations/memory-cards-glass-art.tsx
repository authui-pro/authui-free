import { useId, type ComponentProps } from "react"

import { AI_TINT_FILL } from "./ai-models-a-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 991b3bde · MIT License · https://authui.pro/license

const CHIP = "fill-white/75 stroke-[#dfe2ea] dark:fill-white/6 dark:stroke-white/16"
const BAR = "fill-[#d4d7df] dark:fill-white/20"
const TINT = "text-[#5a37ee] dark:text-[#b3a1ff]"

/**
 * Glass: a blue-to-violet bookmark tile with a spark between two frosted memory cards, in a violet
 * glow: what the assistant remembers.
 */
export function MemoryCardsGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  return (
    <SceneRoot className={className} {...props}>
      <svg width="264" height="154" viewBox="0 0 240 140" fill="none" className="block">
        <defs>
          <radialGradient id={`${id}-g`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.35" className={TINT} />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" className={TINT} />
          </radialGradient>
          <linearGradient id={`${id}-t`} x1="0" y1="0" x2="1" y2="1">
            <stop
              offset="0"
              stopColor="currentColor"
              className="text-[#4f7cff] dark:text-[#5b7fff]"
            />
            <stop offset="1" stopColor="currentColor" className={TINT} />
          </linearGradient>
        </defs>
        <ellipse cx="120" cy="72" rx="96" ry="62" fill={`url(#${id}-g)`} />
        <g transform="rotate(-8 56 76)">
          <rect x="20" y="40" width="70" height="80" rx="12" strokeWidth="1.2" className={CHIP} />
          <rect x="32" y="56" width="40" height="6" rx="3" className={BAR} />
          <rect x="32" y="70" width="46" height="6" rx="3" className={BAR} />
          <rect x="32" y="84" width="30" height="6" rx="3" className={BAR} />
        </g>
        <g transform="rotate(7 186 74)">
          <rect x="152" y="38" width="70" height="80" rx="12" strokeWidth="1.2" className={CHIP} />
          <rect x="164" y="54" width="44" height="6" rx="3" className={BAR} />
          <rect x="164" y="68" width="34" height="6" rx="3" className={BAR} />
          <rect x="164" y="96" width="46" height="10" rx="5" className={BAR} />
        </g>
        <rect x="80" y="28" width="80" height="88" rx="18" fill={`url(#${id}-t)`} />
        <rect
          x="84"
          y="32"
          width="72"
          height="80"
          rx="15"
          strokeWidth="1.5"
          className="stroke-white/55 dark:stroke-white/30"
        />
        <path
          d="M134 94 120 86 106 94V54a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4z"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M120 60 Q121 67 127 68 Q121 69 120 76 Q119 69 113 68 Q119 67 120 60Z"
          fill="#fff"
        />
        <path
          d="M170 12 Q171 22 180 23 Q171 24 170 34 Q169 24 160 23 Q169 22 170 12Z"
          className={AI_TINT_FILL}
        />
        <path
          d="M62 14 Q62.6 19 67 19.6 Q62.6 20.2 62 25 Q61.4 20.2 57 19.6 Q61.4 19 62 14Z"
          opacity="0.7"
          className={AI_TINT_FILL}
        />
      </svg>
    </SceneRoot>
  )
}
