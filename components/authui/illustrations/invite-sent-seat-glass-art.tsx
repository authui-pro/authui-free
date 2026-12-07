import { useId, type ComponentProps } from "react"

import {
  TEAM_GLASS as G,
  TeamGlassScene,
  sparklePath,
  teamGlassFills,
  toneFill,
  toneStroke,
} from "./teams-glass-parts"

// Copyright (c) 2026 AuthUI · shared file f8512ec5 · MIT License · https://authui.pro/license

/**
 * Glass: a glossy envelope tile with a check between a member card and an empty dashed seat: an
 * invitation sent, a seat held for the new member.
 */
export function InviteSentSeatGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  const f = teamGlassFills(id)
  return (
    <TeamGlassScene
      id={id}
      tone="violet"
      viewBox="0 0 220 132"
      width={264}
      height={158}
      className={className}
      {...props}
    >
      <ellipse cx="110" cy="68" rx="100" ry="62" fill={f.glow} />
      <g transform="rotate(-8 51 73)">
        <rect x="22" y="40" width="58" height="66" rx="12" className={G.card} />
        <circle cx="51" cy="62" r="10" className={G.cardBar} />
        <rect x="36" y="80" width="30" height="5" rx="2.5" className={G.cardBar} />
        <rect x="40" y="90" width="22" height="5" rx="2.5" className={G.cardBar} />
      </g>
      <g transform="rotate(8 169 73)">
        <rect x="140" y="40" width="58" height="66" rx="12" className={G.card} />
        <rect
          x="152"
          y="58"
          width="34"
          height="34"
          rx="9"
          strokeWidth="1.6"
          strokeDasharray="4 4"
          className="stroke-muted-foreground"
        />
      </g>
      <rect x="72" y="22" width="76" height="76" rx="18" fill={f.accent} />
      <rect x="72.5" y="22.5" width="75" height="75" rx="17.5" stroke="#fff" strokeOpacity="0.55" />
      <path
        d="M88 46h44v28H88zM88 47l22 15 22-15"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="140" cy="88" r="13" fill="#fff" />
      <path
        d="M134 88l4 4 8-8"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={toneStroke("violet")}
      />
      <path d={sparklePath(196, 25, 7)} className={toneFill("violet", "a2")} />
      <circle cx="24" cy="24" r="4" opacity="0.5" className={toneFill("violet")} />
    </TeamGlassScene>
  )
}
