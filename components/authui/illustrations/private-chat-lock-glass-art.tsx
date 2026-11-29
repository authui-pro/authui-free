import { useId, type ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 373356c2 · MIT License · https://authui.pro/license

const TINT = "fill-[#5a37ee] dark:fill-[#b3a1ff]"
const TINT_LINE = "stroke-[#5a37ee] dark:stroke-[#b3a1ff]"
const CHIP =
  "fill-white/78 stroke-[#786ec8]/25 drop-shadow-[0_6px_10px_rgb(60_40_160/0.12)] dark:fill-[#303044]/85 dark:stroke-white/18"
const BAR = "fill-[#5b46f0]/18 dark:fill-white/26"
const BUBBLE =
  "M70 22 H138 A14 14 0 0 1 152 36 V82 A14 14 0 0 1 138 96 H96 L78 112 V96 H70 A14 14 0 0 1 56 82 V36 A14 14 0 0 1 70 22Z"
const EYE_OFF = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20",
]

/**
 * Glass: a blue-to-violet chat bubble with a white padlock over a tilted frosted note, a frosted
 * chip with a crossed-out eye: chats kept private.
 */
export function PrivateChatLockGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  return (
    <SceneRoot className={className} {...props}>
      <svg
        viewBox="12 14 184 116"
        width="258"
        height="162"
        fill="none"
        className="block overflow-visible"
      >
        <defs>
          <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
            <stop
              offset="0"
              stopColor="currentColor"
              className="text-[#4f7cff] dark:text-[#5b7fff]"
            />
            <stop
              offset="1"
              stopColor="currentColor"
              className="text-[#5a37ee] dark:text-[#b3a1ff]"
            />
          </linearGradient>
          <radialGradient id={`${id}-g`}>
            <stop
              offset="0"
              stopColor="currentColor"
              className="text-[#7c66ff]/28 dark:text-[#9682ff]/35"
            />
            <stop
              offset="1"
              stopColor="currentColor"
              stopOpacity="0"
              className="text-[#7c66ff]/28 dark:text-[#9682ff]/35"
            />
          </radialGradient>
          <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx="104" cy="68" rx="86" ry="56" fill={`url(#${id}-g)`} />
        <g transform="rotate(-8 45 64)">
          <rect x="16" y="30" width="58" height="68" rx="12" className={CHIP} />
          <rect x="26" y="48" width="34" height="6" rx="3" className={BAR} />
          <rect x="26" y="62" width="24" height="6" rx="3" className={BAR} />
          <rect x="26" y="76" width="30" height="6" rx="3" className={BAR} />
        </g>
        <path d={BUBBLE} fill={`url(#${id}-a)`} />
        <path d={BUBBLE} fill={`url(#${id}-w)`} stroke="#fff" strokeOpacity="0.5" />
        <g
          transform="translate(86 37) scale(1.5)"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </g>
        <rect x="134" y="70" width="60" height="32" rx="16" className={CHIP} />
        <g
          transform="translate(146 79) scale(.6)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={TINT_LINE}
        >
          {EYE_OFF.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <rect x="166" y="83" width="18" height="6" rx="3" className={BAR} />
        <path
          d="M168 18 Q168 28 178 28 Q168 28 168 38 Q168 28 158 28 Q168 28 168 18Z"
          opacity="0.8"
          className={TINT}
        />
        <path
          d="M44 106 Q44 112 50 112 Q44 112 44 118 Q44 112 38 112 Q44 112 44 106Z"
          opacity="0.8"
          className={TINT}
        />
      </svg>
    </SceneRoot>
  )
}
