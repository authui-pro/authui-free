import { useId, type ComponentProps } from "react"

import {
  TEAM_GLASS as G,
  TeamGlassScene,
  sparklePath,
  teamGlassFills,
  toneFill,
  toneStroke,
} from "./teams-glass-parts"

// Copyright (c) 2026 AuthUI · shared file afcbf09f · MIT License · https://authui.pro/license

/**
 * Glass: a glossy "no entry" tile in front of a paper invitation with a "Revoked" chip: the
 * invitation was withdrawn.
 */
export function InviteRevokedGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  const f = teamGlassFills(id)
  return (
    <TeamGlassScene
      id={id}
      tone="iris"
      viewBox="0 0 220 128"
      width={264}
      height={154}
      className={className}
      {...props}
    >
      <ellipse cx="110" cy="64" rx="92" ry="56" fill={f.glow} />
      <g transform="rotate(8 164 60)">
        <rect x="132" y="24" width="62" height="74" rx="12" strokeWidth="1.5" className={G.paper} />
        <rect x="144" y="40" width="38" height="5" rx="2.5" className={G.paperInk} />
        <rect x="144" y="52" width="26" height="5" rx="2.5" className={G.paperInk} />
      </g>
      <rect x="64" y="18" width="80" height="80" rx="22" fill={f.accent} />
      <rect x="67" y="21" width="74" height="30" rx="18" fill="#fff" opacity="0.15" />
      <g
        transform="translate(83 37) scale(1.75)"
        stroke="#fff"
        strokeWidth="1.37"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="m4.9 4.9 14.2 14.2" />
      </g>
      <rect x="20" y="84" width="98" height="28" rx="14" strokeWidth="1.5" className={G.paper} />
      <path
        d="M18 6 6 18M6 6l12 12"
        transform="translate(32 91) scale(0.58)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={toneStroke("iris", "a2")}
      />
      <text x="52" y="102.5" className={G.text}>
        Revoked
      </text>
      <path d={sparklePath(160, 14, 7)} opacity="0.85" className={toneFill("iris")} />
      <path d={sparklePath(198, 108, 5)} opacity="0.85" className={toneFill("iris")} />
    </TeamGlassScene>
  )
}
