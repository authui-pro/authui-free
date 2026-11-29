import { useId, type ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import { GLASS_CARD, GLASS_LINE, GlassGlow, GlowBlur } from "./two-factor-settings-glass-parts"

// Copyright (c) 2026 AuthUI · shared file 71745eee · MIT License · https://authui.pro/license

const AMBER = "text-[#f5a524] dark:text-[#e0921a]"

/** A frosted form with one amber field, a glossy pencil badge and a "2 unsaved" chip. */
export function UnsavedLeaveGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  const blur = `${id}-blur`
  return (
    <SceneRoot className={className} {...props}>
      <svg viewBox="0 0 280 140" className="h-[140px] w-[280px] overflow-visible">
        <GlowBlur id={blur} deviation={18} />
        <defs>
          <linearGradient id={`${id}-hero`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fcd34d" />
            <stop offset="1" stopColor="#f08a12" />
          </linearGradient>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <GlassGlow cx={150} cy={70} r={56} filter={`url(#${blur})`} className={AMBER} />
        <g transform="rotate(-6 110 72)">
          <rect x="48" y="20" width="124" height="104" rx="16" className={GLASS_CARD} />
          <rect x="64" y="36" width="34" height="6" rx="3" className={GLASS_LINE} />
          <rect x="64" y="46" width="92" height="13" rx="5" className={GLASS_LINE} opacity="0.7" />
          <rect x="64" y="68" width="28" height="6" rx="3" className={GLASS_LINE} />
          <rect
            x="64"
            y="78"
            width="92"
            height="13"
            rx="5"
            strokeWidth="1.5"
            className="fill-[#f5a524]/22 stroke-[#f5a524] dark:fill-[#e0921a]/25 dark:stroke-[#e0921a]"
          />
          <circle cx="104" cy="71" r="3.5" className="fill-[#f5a524] dark:fill-[#e0921a]" />
          <rect x="64" y="100" width="40" height="6" rx="3" className={GLASS_LINE} />
        </g>
        <circle
          cx="200"
          cy="56"
          r="38"
          fill="none"
          strokeWidth="1.5"
          className="stroke-[#f5a524]/35 dark:stroke-[#e0921a]/40"
        />
        <circle cx="200" cy="56" r="30" fill={`url(#${id}-hero)`} />
        <circle cx="200" cy="56" r="30" fill={`url(#${id}-sheen)`} />
        <g
          transform="translate(183 39) scale(1.4)"
          fill="none"
          stroke="#fff"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
          <path d="m15 5 4 4" />
        </g>
        <rect x="158" y="100" width="100" height="28" rx="14" className={GLASS_CARD} />
        <circle cx="174" cy="114" r="4" className="fill-[#f5a524] dark:fill-[#e0921a]" />
        <text x="184" y="118.5" className="fill-foreground text-xs font-medium">
          2 unsaved
        </text>
        <path
          d="M246 20 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z"
          className="fill-[#f5a524] dark:fill-[#e0921a]"
        />
        <path
          d="M36 34 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"
          className="fill-[#f5a524] opacity-70 dark:fill-[#e0921a]"
        />
      </svg>
    </SceneRoot>
  )
}
