import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import {
  INK_BLOB,
  INK_BLOB_SOFT,
  INK_FILL,
  INK_UNDER,
  InkLine,
} from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file d77ce6cf · MIT License · https://authui.pro/license

/**
 * Ink drawing: a wall calendar on a yellow blob, the first five days crossed out and the last day,
 * the 11th, circled on a yellow spot, with a few strokes of emphasis around it.
 */
export function TrialCalendarInkArt({ className, ...props }: ComponentProps<"div">) {
  const page =
    "M47 33C46.4 27.6 49 25.6 55 25.8L165.6 26.4C171.4 26.6 173.6 29 173.4 34.6L172.8 84.4C172.6 90 170.2 92.2 164.4 92L54.6 91.4C49 91.2 46.8 88.8 47 83.4Z"
  return (
    <SceneRoot className={className} {...props}>
      <svg width="240" height="128" viewBox="22 0 196 104" className="block overflow-visible">
        <path
          d="M70 18c22-12 60-14 86-4s46 30 40 56-34 34-66 32-62-8-74-28 -8-44 14-56z"
          className={INK_BLOB}
        />
        <circle cx="196" cy="26" r="7" className={INK_BLOB_SOFT} />
        <path d={page} className={INK_UNDER} />
        <path d={page} strokeWidth="2" strokeLinejoin="round" className={INK_FILL} />
        <InkLine d="M47.4 44.6L173 45.2" strokeWidth="2" />
        <InkLine d="M76 18.6V33M144.4 18.4V32.6" strokeWidth="2.4" />
        <InkLine
          d="M58.5 54.8L65.3 61.6M65.4 54.6L58.8 61.3M74.5 54.8L81.3 61.6M81.4 54.6L74.8 61.3M90.5 54.8L97.3 61.6M97.4 54.6L90.8 61.3M106.5 54.8L113.3 61.6M113.4 54.6L106.8 61.3M122.5 54.8L129.3 61.6M129.4 54.6L122.8 61.3"
          strokeWidth="1.8"
        />
        <g className="fill-foreground">
          {[
            [142, 58],
            [158, 58],
            [62, 73],
            [78, 73],
            [94, 73],
            [110, 73],
            [126, 73],
            [142, 73],
          ].map(([cx, cy]) => (
            <circle key={`${String(cx)}-${String(cy)}`} cx={cx} cy={cy} r="1.8" />
          ))}
        </g>
        <circle cx="159.5" cy="73.5" r="10" className={INK_BLOB} />
        <InkLine
          d="M147.6 71.4C148.4 64.2 154.6 61.4 160.4 62.2 167 63.2 169.6 68.6 168.8 74.2 167.8 80.4 162 83.2 156.4 82.4 150.6 81.4 147.4 77 148.8 70.6"
          strokeWidth="2"
        />
        <text x="158" y="78" textAnchor="middle" className="fill-foreground text-xs font-bold">
          11
        </text>
        <InkLine d="M186 50l8-4M188 62h9M184 74l8 4" strokeWidth="1.8" />
        <InkLine d="M30 64l-6-3M32 76h-8" strokeWidth="1.8" />
      </svg>
    </SceneRoot>
  )
}
