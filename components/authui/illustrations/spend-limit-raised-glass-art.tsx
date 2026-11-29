import { useId, type ComponentProps } from "react"

import { AIU, AiUsageArtSvg } from "./ai-usage-b-parts"

// Copyright (c) 2026 AuthUI · shared file 565420d8 · MIT License · https://authui.pro/license

const A = "text-[#4f7cff] dark:text-[#5b7fff]"
const B = "text-[#5a37ee] dark:text-[#b3a1ff]"
const CHIP = "fill-card/80 stroke-foreground/20"
const BAR = "fill-[#4f7cff]/70 dark:fill-[#5b7fff]/70"

/**
 * Glass: a violet up-arrow tile on a glow, a frosted bar-chart card tilted behind it and a frosted
 * chip with a green dot: the spend limit went up.
 */
export function SpendLimitRaisedGlassArt(props: ComponentProps<"div">) {
  const id = useId()
  return (
    <AiUsageArtSvg width={200} height={128} viewBox="0 0 200 128" {...props}>
      <defs>
        <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="currentColor" className={A} />
          <stop offset="1" stopColor="currentColor" className={B} />
        </linearGradient>
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor="currentColor" stopOpacity="0.3" className={B} />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" className={B} />
        </radialGradient>
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="66" rx="90" ry="58" fill={`url(#${id}-g)`} />
      <g transform="rotate(-6 42 76)">
        <rect x="14" y="44" width="56" height="64" rx="12" className={CHIP} />
        <rect x="24" y="88" width="10" height="12" rx="3" className={BAR} />
        <rect x="38" y="78" width="10" height="22" rx="3" className={BAR} />
        <rect x="52" y="66" width="10" height="34" rx="3" className={BAR} />
      </g>
      <rect x="66" y="16" width="72" height="72" rx="18" fill={`url(#${id}-a)`} />
      <rect
        x="66"
        y="16"
        width="72"
        height="72"
        rx="18"
        fill={`url(#${id}-w)`}
        stroke="#fff"
        strokeOpacity="0.5"
      />
      <g transform="translate(78 28) scale(2)" stroke="#fff" strokeWidth="2.4">
        <path d="m5 12 7-7 7 7M12 19V5" />
      </g>
      <rect x="124" y="76" width="66" height="32" rx="16" className={CHIP} />
      <circle cx="142" cy="92" r="7" className={AIU.ok} />
      <rect x="154" y="88" width="26" height="8" rx="4" className={BAR} />
      <path
        d="M164 18Q164 28 174 28 164 28 164 38 164 28 154 28 164 28 164 18Z"
        opacity="0.8"
        className={AIU.tint}
      />
    </AiUsageArtSvg>
  )
}
