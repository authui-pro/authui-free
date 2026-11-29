import { useId, type ComponentProps } from "react"

import { AI_TINT, CREDIT_GLASS as G, CreditGlassDefs, sparkle } from "./ai-usage-a-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file ca860c52 · MIT License · https://authui.pro/license

/**
 * Glass: a stack of blue-violet coins beside a glossy coins tile and a frosted chip with an amount
 * (`amount`, default "+1,000"; the chip widens for longer amounts).
 */
export function CreditCoinsGlassArt({
  amount = "+1,000",
  className,
  ...props
}: ComponentProps<"div"> & { amount?: string }) {
  const chip = 58 + Math.max(0, amount.length - 6) * 7
  const id = useId()
  return (
    <SceneRoot className={className} {...props}>
      <svg
        width="260"
        height="130"
        viewBox="20 6 156 78"
        fill="none"
        className="block overflow-visible"
      >
        <CreditGlassDefs id={id} />
        <ellipse cx="98" cy="46" rx="76" ry="40" fill={`url(#${id}-glow)`} />
        <ellipse cx="62" cy="74" rx="26" ry="8" opacity={0.55} className={G.b} />
        <rect x="36" y="62" width="52" height="12" opacity={0.55} className={G.b} />
        <ellipse cx="62" cy="62" rx="26" ry="8" opacity={0.7} className={G.a} />
        <ellipse cx="62" cy="58" rx="26" ry="8" opacity={0.6} className={G.b} />
        <rect x="36" y="46" width="52" height="12" opacity={0.6} className={G.b} />
        <ellipse cx="62" cy="46" rx="26" ry="8" opacity={0.85} className={G.a} />
        <rect x="80" y="8" width="52" height="52" rx="15" fill={`url(#${id}-g)`} />
        <rect
          x="80.5"
          y="8.5"
          width="51"
          height="51"
          rx="14.5"
          stroke="#fff"
          strokeOpacity="0.45"
        />
        <g
          transform="translate(94 22)"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="8" cy="8" r="6" />
          <path d="M18.09 10.37A6 6 0 1 1 10.34 18" />
          <path d="M7 6h1v4" />
          <path d="m16.71 13.88.7.71-2.82 2.82" />
        </g>
        <rect x={143 - chip / 2} y="54" width={chip} height="26" rx="13" className={G.chip} />
        <text
          x="143"
          y="71.5"
          textAnchor="middle"
          className="fill-foreground text-xs font-semibold tabular-nums"
        >
          {amount}
        </text>
        <path d={sparkle(150, 18, 7)} className={AI_TINT} />
        <path d={sparkle(30, 30, 4)} className={G.a} />
      </svg>
    </SceneRoot>
  )
}
