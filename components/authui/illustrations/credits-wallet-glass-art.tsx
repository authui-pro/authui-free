import { useId, type ComponentProps } from "react"

import { AI_TINT, CREDIT_GLASS as G, CreditGlassDefs, sparkle } from "./ai-usage-a-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 9b603028 · MIT License · https://authui.pro/license

/**
 * Glass: coins falling into a glossy blue-violet wallet with a clasp and a chip with the credits
 * added (`amount`, default "+1,000"; the chip widens for longer amounts).
 */
export function CreditsWalletGlassArt({
  amount = "+1,000",
  className,
  ...props
}: ComponentProps<"div"> & { amount?: string }) {
  const id = useId()
  const chip = 76 + Math.max(0, amount.length - 6) * 7
  const grad = `url(#${id}-g)`
  return (
    <SceneRoot className={className} {...props}>
      <svg
        width="260"
        height="166"
        viewBox="0 0 200 128"
        fill="none"
        className="block overflow-visible"
      >
        <CreditGlassDefs id={id} />
        <ellipse cx="100" cy="70" rx="96" ry="56" fill={`url(#${id}-glow)`} />
        {[
          [84, 22],
          [104, 12],
          [122, 26],
        ].map(([cx, cy]) => (
          <g key={cx}>
            <ellipse cx={cx} cy={cy} rx="13" ry="5" fill={grad} />
            <ellipse cx={cx} cy={(cy ?? 0) - 2} rx="13" ry="5" opacity={0.9} className={G.a} />
          </g>
        ))}
        <path
          d="M94 34v8M104 26v10M114 38v6"
          strokeWidth="2"
          strokeLinecap="round"
          opacity={0.6}
          className={G.aLine}
        />
        <rect x="50" y="48" width="100" height="64" rx="16" fill={grad} />
        <rect
          x="50.5"
          y="48.5"
          width="99"
          height="63"
          rx="15.5"
          stroke="#fff"
          strokeOpacity="0.45"
        />
        <rect x="62" y="56" width="76" height="8" rx="4" fill="#fff" opacity={0.35} />
        <rect x="118" y="72" width="40" height="24" rx="10" className={G.side} />
        <circle cx="130" cy="84" r="4" className={G.b} />
        <rect
          x={82 - chip / 2}
          y="96"
          width={chip}
          height="26"
          rx="13"
          className="stroke-foreground/18 fill-white/75 dark:fill-[#282c36]/80 dark:stroke-white/16"
        />
        <text
          x="82"
          y="113.5"
          textAnchor="middle"
          className="fill-foreground text-xs font-semibold tabular-nums"
        >
          {amount}
        </text>
        <path d={sparkle(160, 40, 7)} className={AI_TINT} />
      </svg>
    </SceneRoot>
  )
}
