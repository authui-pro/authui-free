import { useId, type ComponentProps } from "react"

import { GLASS_TF as G, GlassDefs, GlassScene } from "./two-factor-glass-parts"

// Copyright (c) 2026 AuthUI · shared file babe8123 · MIT License · https://authui.pro/license

/** A glass timer run down to 0:00, a start-again badge at its side. */
export function SignInTimedOutGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  return (
    <GlassScene className={className} {...props}>
      <GlassDefs id={id} x2={0.5} end={0.55} />
      <circle cx="84" cy="56" r="62" fill={`url(#${id}-b2)`} />
      <circle cx="158" cy="100" r="58" fill={`url(#${id}-b1)`} />
      <ellipse cx="120" cy="140" rx="50" ry="7" fill={`url(#${id}-sh)`} />
      <circle cx="120" cy="72" r="56" fill={`url(#${id}-t)`} className={G.edge} />
      <circle cx="120" cy="72" r="44" className={G.screen} />
      <circle cx="120" cy="72" r="36" strokeWidth="5" className={G.track} />
      <circle cx="120" cy="36" r="3.5" className={G.muted} />
      <text
        x="120"
        y="78"
        textAnchor="middle"
        fontSize="17"
        fontWeight="600"
        className={`font-mono ${G.muted}`}
      >
        0:00
      </text>
      <circle cx="120" cy="72" r="56" fill={`url(#${id}-w)`} />
      <g transform="translate(166 112)" strokeWidth="2.2" strokeLinecap="round">
        <circle r="19" className={G.accent} />
        <path d="M7 -2 A7.5 7.5 0 1 1 3 -6.5" className={G.onAccentLine} />
        <path d="M2.5 -11 L3.5 -6 L-1.5 -5" strokeLinejoin="round" className={G.onAccentLine} />
      </g>
    </GlassScene>
  )
}
