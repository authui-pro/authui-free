import { useId, type ComponentProps } from "react"

import {
  TEAM_GLASS as G,
  TeamGlassScene,
  sparklePath,
  teamGlassFills,
  toneFill,
  toneStroke,
} from "./teams-glass-parts"

// Copyright (c) 2026 AuthUI · shared file 52cecef3 · MIT License · https://authui.pro/license

/**
 * Glass: a glossy paper-plane tile in front of a paper request with a "Requested" chip: a request
 * to join is on its way to the admins.
 */
export function RequestSentGlassArt({ className, ...props }: ComponentProps<"div">) {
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
      <path
        d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11zM21.854 2.147l-10.94 10.939"
        transform="translate(83 37) scale(1.75)"
        stroke="#fff"
        strokeWidth="1.37"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="20" y="84" width="112" height="28" rx="14" strokeWidth="1.5" className={G.paper} />
      <g
        transform="translate(32 91) scale(0.58)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={toneStroke("iris", "a2")}
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </g>
      <text x="52" y="102.5" className={G.text}>
        Requested
      </text>
      <path d={sparklePath(160, 14, 7)} opacity="0.85" className={toneFill("iris")} />
      <path d={sparklePath(198, 108, 5)} opacity="0.85" className={toneFill("iris")} />
    </TeamGlassScene>
  )
}
