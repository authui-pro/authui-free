import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import { ArtSvg, BAD_STROKE, BAD_TINT, Card, SLAB, T, T_MUTED } from "./teams-ui-scene-parts"

// Copyright (c) 2026 AuthUI · shared file 26a9e459 · MIT License · https://authui.pro/license

/**
 * UI fragments: an invitation row with the address struck through and an "Off" tag, and a
 * card with a red cross under it: the invite link stops working.
 */
export function InviteRevokeRowUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <ArtSvg width={216} height={96} scale={1.35}>
        <Card x={8} y={8} width={200} height={36} rx={8} />
        <circle cx="28" cy="26" r="9" className="fill-muted stroke-border dark:stroke-input" />
        <text x="44" y="30.5" className={`${T_MUTED} font-medium`}>
          ava@example.com
        </text>
        <path d="M43 26.5H152" strokeWidth="1.5" className="stroke-muted-foreground" />
        <rect x="160" y="17" width="38" height="18" rx="5" className="fill-muted" />
        <text x="179" y="30" textAnchor="middle" className={`${T_MUTED} font-medium`}>
          Off
        </text>
        <rect x="48" y="56" width="154" height="32" rx="8" className={SLAB} />
        <Card x={46} y={52} width={154} height={32} rx={8} />
        <circle cx="64" cy="68" r="8" className={BAD_TINT} />
        <path
          d="M60.5 64.5 l7 7 M67.5 64.5 l-7 7"
          strokeWidth="1.8"
          strokeLinecap="round"
          className={BAD_STROKE}
        />
        <text x="78" y="72.5" className={T}>
          Link stops working
        </text>
      </ArtSvg>
    </SceneRoot>
  )
}
