import { useId, type ComponentProps } from "react"

import { GLASS_TF as G, GlassDefs, GlassScene } from "./two-factor-glass-parts"

// Copyright (c) 2026 AuthUI · shared file 3d0dde51 · MIT License · https://authui.pro/license

/** A glass sheet of backup codes: one crossed out as used, the next one picked. */
export function BackupCodeGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  return (
    <GlassScene className={className} {...props}>
      <GlassDefs id={id} x2={0.5} end={0.5} />
      <circle cx="160" cy="54" r="64" fill={`url(#${id}-b2)`} />
      <circle cx="80" cy="100" r="60" fill={`url(#${id}-b1)`} />
      <ellipse cx="120" cy="140" rx="70" ry="7" fill={`url(#${id}-sh)`} />
      <rect
        x="56"
        y="16"
        width="136"
        height="112"
        rx="14"
        transform="rotate(-6 124 72)"
        className={`${G.screen2} ${G.edge}`}
      />
      <rect
        x="50"
        y="20"
        width="140"
        height="114"
        rx="14"
        fill={`url(#${id}-t)`}
        className={G.edge}
      />
      <g transform="translate(70 40)">
        <circle r="9" className={G.accent} />
        <circle cx="-3" cy="0" r="2.8" strokeWidth="1.6" className={G.onAccentLine} />
        <path
          d="M-0.2 0 H5.5 M4 0 V2.8"
          strokeWidth="1.6"
          strokeLinecap="round"
          className={G.onAccentLine}
        />
      </g>
      <rect x="86" y="36" width="52" height="4" rx="2" className={G.screen2} />
      <rect x="86" y="44" width="34" height="3" rx="1.5" className={G.screen2} />
      <g fontSize="13" textAnchor="middle" className="font-mono">
        <text x="120" y="76" className={G.muted}>
          k7f2-9qxa
        </text>
        <line x1="84" y1="71.5" x2="156" y2="71.5" strokeWidth="1.3" className={G.mutedLine} />
        <rect
          x="76"
          y="86"
          width="88"
          height="22"
          rx="7"
          strokeWidth="1.5"
          className={`${G.screen} stroke-[#3b6cf6] dark:stroke-[#8ea4ff]`}
        />
        <text x="120" y="101.5" fontWeight="600" className={G.ink}>
          m4tp-2zrw
        </text>
        <text x="120" y="124" className={G.ink}>
          h8wd-6cbn
        </text>
      </g>
      <rect x="50" y="20" width="140" height="114" rx="14" fill={`url(#${id}-w)`} />
    </GlassScene>
  )
}
