import { useId, type ComponentProps } from "react"

import { GLASS_TF as G, GlassDefs, GlassScene } from "./two-factor-glass-parts"

// Copyright (c) 2026 AuthUI · shared file ad9ed4b4 · MIT License · https://authui.pro/license

/** A glass padlock on a warm glow, a red clock badge for the wait before the next try. */
export function AccountLockedGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  const shackle = "M98 64 V46 A22 22 0 0 1 142 46 V64"
  return (
    <GlassScene className={className} {...props}>
      <GlassDefs id={id} warm x2={0.5} end={0.55} />
      <circle cx="150" cy="58" r="62" fill={`url(#${id}-b1)`} />
      <circle cx="86" cy="100" r="54" fill={`url(#${id}-b2)`} />
      <ellipse cx="120" cy="140" rx="50" ry="7" fill={`url(#${id}-sh)`} />
      <path d={shackle} strokeWidth="10" strokeLinecap="round" className={G.shackle} />
      <path d={shackle} fill="none" className={G.edge} />
      <rect
        x="78"
        y="58"
        width="84"
        height="72"
        rx="18"
        fill={`url(#${id}-t)`}
        className={G.edge}
      />
      <circle cx="120" cy="88" r="7" className={G.ink} />
      <rect x="117" y="91" width="6" height="16" rx="3" className={G.ink} />
      <rect x="78" y="58" width="84" height="72" rx="18" fill={`url(#${id}-w)`} />
      <g transform="translate(164 118)" strokeWidth="2">
        <circle r="19" className={G.red} />
        <circle r="12" className={G.onAccentLine} />
        <path
          d="M0 -7 V0 L5 3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={G.onAccentLine}
        />
      </g>
    </GlassScene>
  )
}
