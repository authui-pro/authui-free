import { useId, type ComponentProps } from "react"

import { GLASS_TF as G, GlassDefs, GlassScene } from "./two-factor-glass-parts"

// Copyright (c) 2026 AuthUI · shared file da6f6dc6 · MIT License · https://authui.pro/license

/** A glass envelope with a six-digit code card rising out of it and a one-message badge. */
export function EmailCodeGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  const front = "M56 70 L120 104 L184 70 V120 A14 14 0 0 1 170 134 H70 A14 14 0 0 1 56 120 Z"
  return (
    <GlassScene className={className} {...props}>
      <GlassDefs id={id} x2={0.5} end={0.6} />
      <circle cx="88" cy="56" r="64" fill={`url(#${id}-b1)`} />
      <circle cx="160" cy="104" r="58" fill={`url(#${id}-b2)`} />
      <ellipse cx="120" cy="140" rx="64" ry="7" fill={`url(#${id}-sh)`} />
      <rect x="56" y="52" width="128" height="82" rx="14" className={`${G.screen2} ${G.edge}`} />
      <rect x="72" y="16" width="96" height="66" rx="11" className={`${G.screen} ${G.edge}`} />
      <text
        x="120"
        y="46"
        textAnchor="middle"
        fontSize="15"
        fontWeight="600"
        letterSpacing="0.5"
        className={`font-mono ${G.ink}`}
      >
        531 207
      </text>
      <rect x="96" y="56" width="48" height="4" rx="2" className={G.screen2} />
      <path d={front} fill={`url(#${id}-t)`} className={G.edge} />
      <path d={front} fill={`url(#${id}-w)`} />
      <path d="M60 128 L106 100 M180 128 L134 100" strokeWidth="1.2" className={G.track} />
      <g transform="translate(178 24)">
        <circle r="12" className={G.accent} />
        <text y="4.3" textAnchor="middle" fontSize="12" fontWeight="700" className={G.onAccent}>
          1
        </text>
      </g>
    </GlassScene>
  )
}
