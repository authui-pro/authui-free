import { useId, type ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 86b1d9ce · MIT License · https://authui.pro/license

/** Frosted side bubbles: white glass in light, a smoky slate in dark. */
const FROST = "fill-white/85 stroke-[#d3d6dd] dark:fill-[#464a56]/85 dark:stroke-white/18"
/** The violet of the AI tint (the tile's end colour, the typing dots, the sparkles). */
const TINT = "fill-[#5a37ee] dark:fill-[#b3a1ff]"

/**
 * Glass: a blue-to-violet tile with a white check between a frosted message bubble and a typing
 * bubble, in a soft violet glow: the feedback got through.
 */
export function FeedbackSentGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  return (
    <SceneRoot className={className} {...props}>
      <svg width="160" height="112" viewBox="0 0 160 112" fill="none" className="block">
        <defs>
          <radialGradient id={`${id}-glow`}>
            <stop
              offset="0"
              stopOpacity="0.35"
              className="[stop-color:#5a37ee] dark:[stop-color:#b3a1ff]"
            />
            <stop
              offset="1"
              stopOpacity="0"
              className="[stop-color:#5a37ee] dark:[stop-color:#b3a1ff]"
            />
          </radialGradient>
          <linearGradient id={`${id}-tile`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className="[stop-color:#4f7cff] dark:[stop-color:#5b7fff]" />
            <stop offset="1" className="[stop-color:#5a37ee] dark:[stop-color:#b3a1ff]" />
          </linearGradient>
        </defs>
        <ellipse cx="80" cy="58" rx="76" ry="52" fill={`url(#${id}-glow)`} />
        <g transform="translate(18 34) rotate(-10)">
          <rect x="0.5" y="0.5" width="56" height="40" rx="10" className={FROST} />
          <rect x="9" y="11" width="34" height="5" rx="2.5" className="fill-border" />
          <rect x="9" y="22" width="22" height="5" rx="2.5" className="fill-border" />
        </g>
        <rect x="58" y="24" width="60" height="60" rx="16" fill={`url(#${id}-tile)`} />
        <rect
          x="58.5"
          y="24.5"
          width="59"
          height="59"
          rx="15.5"
          stroke="#fff"
          strokeOpacity="0.5"
          strokeDasharray="56 300"
        />
        <path
          d="M75 56l9 9 18-20"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(110 64) rotate(8)">
          <rect x="0.5" y="0.5" width="40" height="28" rx="9" className={FROST} />
          <circle cx="12" cy="14" r="2.5" className={TINT} />
          <circle cx="20" cy="14" r="2.5" opacity="0.6" className={TINT} />
          <circle cx="28" cy="14" r="2.5" opacity="0.35" className={TINT} />
        </g>
        <path
          d="M128 18l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z"
          opacity="0.7"
          className={TINT}
        />
        <path
          d="M30 92l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2z"
          opacity="0.6"
          className={TINT}
        />
      </svg>
    </SceneRoot>
  )
}
