import { useId, type ComponentProps } from "react"

import { TEAM_GLASS as G, TeamGlassScene, sparklePath, teamGlassFills } from "./teams-glass-parts"

// Copyright (c) 2026 AuthUI · shared file 602a871a · MIT License · https://authui.pro/license

/**
 * Glass: a glossy office tower between two lower blocks with a frosted "Ready" chip: the new
 * organization is created.
 */
export function OrgReadyGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  const f = teamGlassFills(id)
  return (
    <TeamGlassScene
      id={id}
      tone="indigo"
      viewBox="0 0 200 125"
      width={240}
      height={150}
      className={className}
      {...props}
    >
      <ellipse cx="100" cy="66" rx="94" ry="56" fill={f.glow} />
      <rect x="34" y="40" width="40" height="72" rx="8" fill={f.accent} opacity="0.45" />
      <rect x="126" y="54" width="40" height="58" rx="8" fill={f.accent} opacity="0.45" />
      <rect x="68" y="14" width="64" height="98" rx="10" fill={f.accent} />
      <rect
        x="68"
        y="14"
        width="64"
        height="98"
        rx="10"
        fill={f.sheen}
        stroke="#fff"
        strokeOpacity="0.5"
      />
      <g fill="#fff">
        <rect x="80" y="28" width="14" height="9" rx="2" />
        <rect x="106" y="28" width="14" height="9" rx="2" opacity="0.7" />
        <rect x="80" y="46" width="14" height="9" rx="2" opacity="0.7" />
        <rect x="106" y="46" width="14" height="9" rx="2" />
        <rect x="91" y="86" width="18" height="26" rx="3" opacity="0.9" />
      </g>
      <rect x="112" y="60" width="78" height="30" rx="15" className={G.frost} />
      <circle cx="128" cy="75" r="9" fill={f.accent} />
      <path
        d="M124 75l3 3 5-6"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="143" y="79.5" className={G.text}>
        Ready
      </text>
      <path d={sparklePath(30, 29, 9)} fill={f.accent} opacity="0.8" />
    </TeamGlassScene>
  )
}
