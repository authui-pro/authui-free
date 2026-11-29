import type { ComponentProps, ReactNode } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file f25eace7 · MIT License · https://authui.pro/license

const SHADOW =
  "drop-shadow-[0_8px_12px_rgb(0_0_0/0.12)] dark:drop-shadow-[0_8px_12px_rgb(0_0_0/0.5)]"
/** A raised surface: the card over the page colour (opaque in glass themes). */
const SHEET = "fill-card stroke-border"
const ACCENT_TINT = "fill-blue-500/14"
const ACCENT_LINE = "fill-none stroke-blue-600 dark:stroke-blue-400"
const ACCENT_FILL = "fill-blue-600 dark:fill-blue-500"

/** A raised circle with a 24-grid line icon inside (`stroke` sets its colour). */
function Channel({
  cx,
  cy,
  solid = false,
  children,
}: {
  cx: number
  cy: number
  solid?: boolean
  children: ReactNode
}) {
  return (
    <>
      <g className={SHADOW}>
        <circle cx={cx} cy={cy} r="20" className="fill-background" />
        <circle cx={cx} cy={cy} r="20" className={solid ? ACCENT_FILL : SHEET} />
      </g>
      <g
        transform={`translate(${String(cx - 9)} ${String(cy - 9)}) scale(0.75)`}
        strokeWidth="2.67"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={solid ? "fill-none stroke-white" : "stroke-foreground fill-none"}
      >
        {children}
      </g>
    </>
  )
}

/** A "Mentions" card fanning out by dashed lines to email, push (picked) and in-app. */
export function NotificationChannelsArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg viewBox="36 8 248 144" className="h-[144px] w-[248px] overflow-visible">
        <g strokeWidth="1.5" strokeDasharray="3 4" className="stroke-foreground/25 fill-none">
          <path d="M128 84 C110 100 90 104 78 108" />
          <path d="M160 86 L160 104" />
          <path d="M192 84 C210 100 230 104 242 108" />
        </g>
        <g className={SHADOW}>
          <rect x="96" y="16" width="128" height="68" rx="14" className="fill-background" />
          <rect x="96" y="16" width="128" height="68" rx="14" className={SHEET} />
        </g>
        <rect x="110" y="30" width="40" height="40" rx="10" className={ACCENT_TINT} />
        <g
          transform="translate(120 40) scale(0.8333)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={ACCENT_LINE}
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
        </g>
        <text x="160" y="46" fontSize="12" fontWeight="600" className="fill-foreground">
          Mentions
        </text>
        <rect x="160" y="55" width="48" height="7" rx="3.5" className="fill-muted" />
        <Channel cx={62} cy={114}>
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </Channel>
        <Channel cx={160} cy={124} solid>
          <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
          <path d="M12 18h.01" />
        </Channel>
        <Channel cx={258} cy={114}>
          <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
          <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
        </Channel>
      </svg>
    </SceneRoot>
  )
}
