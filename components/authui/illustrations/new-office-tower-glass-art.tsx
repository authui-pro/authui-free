import { useId, type ComponentProps } from "react"

import { TEAM_GLASS as G, TeamGlassScene, sparklePath, teamGlassFills } from "./teams-glass-parts"

// Copyright (c) 2026 AuthUI · shared file 9a3623a9 · MIT License · https://authui.pro/license

/**
 * Glass: a glossy office tower with a smaller one behind it and a frosted plus button: a new
 * organization to create.
 */
export function NewOfficeTowerGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  const f = teamGlassFills(id)
  return (
    <TeamGlassScene
      id={id}
      tone="indigo"
      viewBox="0 0 200 120"
      width={240}
      height={144}
      className={className}
      {...props}
    >
      <ellipse cx="96" cy="64" rx="90" ry="54" fill={f.glow} />
      <rect x="40" y="46" width="44" height="66" rx="8" fill={f.accent} opacity="0.5" />
      <rect x="72" y="10" width="62" height="102" rx="10" fill={f.accent} />
      <rect
        x="72"
        y="10"
        width="62"
        height="102"
        rx="10"
        fill={f.sheen}
        stroke="#fff"
        strokeOpacity="0.5"
      />
      <g fill="#fff">
        <rect x="84" y="24" width="12" height="9" rx="2" />
        <rect x="110" y="24" width="12" height="9" rx="2" opacity="0.7" />
        <rect x="84" y="42" width="12" height="9" rx="2" opacity="0.7" />
        <rect x="110" y="42" width="12" height="9" rx="2" />
        <rect x="84" y="60" width="12" height="9" rx="2" />
        <rect x="110" y="60" width="12" height="9" rx="2" opacity="0.7" />
        <rect x="94" y="86" width="18" height="26" rx="3" opacity="0.9" />
      </g>
      <g fill="#fff" opacity="0.85">
        <rect x="50" y="60" width="9" height="7" rx="2" />
        <rect x="64" y="60" width="6" height="7" rx="2" />
        <rect x="50" y="76" width="9" height="7" rx="2" />
      </g>
      <circle cx="150" cy="84" r="20" className={G.frost} />
      <path
        d="M150 76v16M142 84h16"
        strokeWidth="2.6"
        strokeLinecap="round"
        className="stroke-foreground"
      />
      <path d={sparklePath(170, 27, 9)} fill={f.accent} opacity="0.8" />
    </TeamGlassScene>
  )
}
