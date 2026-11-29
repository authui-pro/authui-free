import { useId, type ComponentProps } from "react"

import { GLASS_TF as G, GlassDefs, GlassScene } from "./two-factor-glass-parts"

// Copyright (c) 2026 AuthUI · shared file 4b434d74 · MIT License · https://authui.pro/license

/** A glass phone showing a six-digit code under a countdown ring, a shield badge beside it. */
export function AuthenticatorCodeGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  return (
    <GlassScene className={className} {...props}>
      <GlassDefs id={id} x2={0.6} end={0.55} />
      <circle cx="156" cy="52" r="66" fill={`url(#${id}-b1)`} />
      <circle cx="82" cy="104" r="56" fill={`url(#${id}-b2)`} />
      <ellipse cx="120" cy="140" rx="46" ry="7" fill={`url(#${id}-sh)`} />
      <rect
        x="82"
        y="10"
        width="76"
        height="126"
        rx="17"
        fill={`url(#${id}-t)`}
        className={G.edge}
      />
      <rect x="88" y="16" width="64" height="114" rx="12" className={G.screen} />
      <rect x="111" y="21" width="18" height="5" rx="2.5" className={G.screen2} />
      <circle cx="120" cy="60" r="17" strokeWidth="3.5" className={G.track} />
      <circle
        cx="120"
        cy="60"
        r="17"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="72 107"
        transform="rotate(-90 120 60)"
        className={G.accentLine}
      />
      <text
        x="120"
        y="64.5"
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        className={`font-mono ${G.ink}`}
      >
        24
      </text>
      <text
        x="120"
        y="102"
        textAnchor="middle"
        fontSize="14"
        fontWeight="600"
        letterSpacing="0.5"
        className={`font-mono ${G.ink}`}
      >
        482 913
      </text>
      <rect x="104" y="114" width="32" height="4" rx="2" className={G.screen2} />
      <rect x="82" y="10" width="76" height="126" rx="17" fill={`url(#${id}-w)`} />
      <g transform="translate(180 98)">
        <circle r="19" fill={`url(#${id}-t)`} className={G.edge} />
        <path d="M0 -9 L8 -6 V0 C8 5 4 8 0 10 C-4 8 -8 5 -8 0 V-6 Z" className={G.accent} />
        <path
          d="M-3.5 0.5 L-1 3 L4 -2"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={G.onAccentLine}
        />
        <circle r="19" fill={`url(#${id}-w)`} />
      </g>
    </GlassScene>
  )
}
