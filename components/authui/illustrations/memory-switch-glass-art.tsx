import { useId, type ComponentProps } from "react"

import { AI_FILL, aiSpark } from "./ai-models-b-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file e7bb6b5b · MIT License · https://authui.pro/license

const GLASS_A = "text-[#4f7cff] dark:text-[#5b7fff]"
const GLASS_B = "text-[#5a37ee] dark:text-[#b3a1ff]"

/**
 * Glass: a blue-to-violet switch switched on, its white knob carrying an AI spark, over a soft
 * glow, a frosted memory chip (bookmark and two bars) under it and two sparkles.
 */
export function MemorySwitchGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  return (
    <SceneRoot className={className} {...props}>
      <svg width="220" height="136" viewBox="0 0 220 136" fill="none" className="block">
        <defs>
          <radialGradient id={`${id}-g`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.35" className={GLASS_B} />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" className={GLASS_B} />
          </radialGradient>
          <linearGradient id={`${id}-t`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="currentColor" className={GLASS_A} />
            <stop offset="1" stopColor="currentColor" className={GLASS_B} />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="62" rx="104" ry="60" fill={`url(#${id}-g)`} />
        <rect x="28" y="22" width="164" height="72" rx="36" fill={`url(#${id}-t)`} />
        <rect
          x="32"
          y="26"
          width="156"
          height="64"
          rx="32"
          strokeWidth="1.5"
          className="stroke-white/55 dark:stroke-white/30"
        />
        <rect x="46" y="52" width="60" height="12" rx="6" className="fill-white/45" />
        <circle cx="156" cy="58" r="28" className="fill-white" />
        <path d={aiSpark(156, 58, 16)} className="fill-[#5a37ee] dark:fill-[#9b85ff]" />
        <rect
          x="58"
          y="104"
          width="104"
          height="26"
          rx="13"
          strokeWidth="1.2"
          className="fill-white/75 stroke-[#dfe2ea] dark:fill-[#2a2d35] dark:stroke-white/16"
        />
        <path d="M72 110h8v12l-4-3-4 3z" className={AI_FILL} />
        <rect
          x="88"
          y="113"
          width="40"
          height="8"
          rx="4"
          className="fill-[#d4d7df] dark:fill-[#4a4e5a]"
        />
        <rect x="134" y="113" width="18" height="8" rx="4" opacity="0.5" className={AI_FILL} />
        <path d={aiSpark(22, 111, 9)} className={AI_FILL} />
        <path d={aiSpark(200, 19.6, 5.4)} opacity="0.7" className={AI_FILL} />
      </svg>
    </SceneRoot>
  )
}
