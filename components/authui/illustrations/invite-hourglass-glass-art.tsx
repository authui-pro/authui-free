import { useId, type ComponentProps } from "react"

import {
  TEAM_GLASS as G,
  TeamGlassScene,
  sparklePath,
  teamGlassFills,
  toneFill,
  toneStroke,
} from "./teams-glass-parts"

// Copyright (c) 2026 AuthUI · shared file 8812b1a5 · MIT License · https://authui.pro/license

/**
 * Glass: a glossy hourglass tile over a paper member card with an "Expired" chip: the invitation
 * ran out.
 */
export function InviteHourglassGlassArt({ className, ...props }: ComponentProps<"div">) {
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
      <ellipse cx="110" cy="66" rx="92" ry="56" fill={f.glow} />
      <g transform="rotate(-8 56 64)">
        <rect x="26" y="28" width="62" height="78" rx="12" strokeWidth="1.5" className={G.paper} />
        <circle cx="57" cy="52" r="10" className={G.paperInk} />
        <rect x="40" y="72" width="34" height="5" rx="2.5" className={G.paperInk} />
        <rect x="45" y="83" width="24" height="5" rx="2.5" className={G.paperInk} />
      </g>
      <rect x="76" y="20" width="76" height="76" rx="20" fill={f.accent} />
      <rect x="79" y="23" width="70" height="28" rx="16" fill="#fff" opacity="0.15" />
      <path
        d="M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"
        transform="translate(94 38) scale(1.7)"
        stroke="#fff"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="126" y="86" width="84" height="28" rx="14" strokeWidth="1.5" className={G.paper} />
      <g
        transform="translate(137 93) scale(0.58)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={toneStroke("iris", "a2")}
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </g>
      <text x="155" y="104.5" className={G.text}>
        Expired
      </text>
      <path d={sparklePath(166, 22, 8)} opacity="0.85" className={toneFill("iris")} />
      <path d={sparklePath(28, 112, 5)} opacity="0.85" className={toneFill("iris")} />
    </TeamGlassScene>
  )
}
