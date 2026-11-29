import { useId, type ComponentProps } from "react"

import { AiUsageArtSvg } from "./ai-usage-b-parts"

// Copyright (c) 2026 AuthUI · shared file 9437ba61 · MIT License · https://authui.pro/license

const SIDE = "fill-[#e7e8ea] stroke-[#14161a]/18 dark:fill-[#2b2d32] dark:stroke-white/16"
const A = "text-[#4f7cff] dark:text-[#5b7fff]"
const B = "text-[#5a37ee] dark:text-[#b3a1ff]"

/**
 * Glass: a violet receipt tile between two tilted grey cards on a soft glow, a "$0.00" chip under
 * it: no receipts yet.
 */
export function ReceiptsEmptyGlassArt(props: ComponentProps<"div">) {
  const id = useId()
  return (
    <AiUsageArtSvg width={200} height={128} viewBox="0 0 200 128" {...props}>
      <defs>
        <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="currentColor" className={A} />
          <stop offset="1" stopColor="currentColor" className={B} />
        </linearGradient>
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor="currentColor" stopOpacity="0.35" className={B} />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" className={B} />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="64" rx="96" ry="60" fill={`url(#${id}-g)`} />
      <rect
        x="34"
        y="30"
        width="46"
        height="62"
        rx="12"
        transform="rotate(-10 57 61)"
        className={SIDE}
      />
      <rect
        x="120"
        y="30"
        width="46"
        height="62"
        rx="12"
        transform="rotate(10 143 61)"
        className={SIDE}
      />
      <rect x="68" y="18" width="64" height="64" rx="18" fill={`url(#${id}-a)`} />
      <rect x="68.5" y="18.5" width="63" height="63" rx="17.5" stroke="#fff" strokeOpacity="0.45" />
      <g transform="translate(84 34) scale(1.35)" stroke="#fff" strokeWidth="2">
        <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
        <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
        <path d="M12 17.5v-11" />
      </g>
      <rect
        x="68"
        y="92"
        width="64"
        height="26"
        rx="13"
        className="fill-white/75 stroke-[#14161a]/18 dark:fill-[#282c36]/80 dark:stroke-white/16"
      />
      <text x="100" y="109.5" textAnchor="middle" className="fill-foreground text-xs font-semibold">
        $0.00
      </text>
      <path
        d="M148 9Q148 16 155 16 148 16 148 23 148 16 141 16 148 16 148 9Z"
        className="fill-[#5a37ee] dark:fill-[#b3a1ff]"
      />
    </AiUsageArtSvg>
  )
}
