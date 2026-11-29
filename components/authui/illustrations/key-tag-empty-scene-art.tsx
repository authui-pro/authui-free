import type { ComponentProps } from "react"

import { DATA_SCENE as S, DataScene, DataSheet } from "./data-scene-parts"

// Copyright (c) 2026 AuthUI · shared file 10684a88 · MIT License · https://authui.pro/license

/**
 * A keys sheet with two dashed empty rows, a flat blue key tile on it, a plus badge, and a tag
 * on a string reading "sk_…": no API key yet.
 */
export function KeyTagEmptySceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <DataScene width={316} height={172} viewBox="8 -10 316 172" className={className} {...props}>
      <rect x="44" y="30" width="176" height="108" rx="12" className={S.shadow} />
      <DataSheet x="40" y="22" width="176" height="108" rx="12" />
      <rect x="56" y="38" width="64" height="8" rx="4" className={S.skeleton} />
      <rect x="56" y="52" width="40" height="6" rx="3" className={S.skeleton} />
      <rect
        x="56"
        y="70"
        width="144"
        height="20"
        rx="6"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        className="stroke-border"
      />
      <rect
        x="56"
        y="98"
        width="144"
        height="20"
        rx="6"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        className="stroke-border"
      />
      <rect x="153" y="48" width="64" height="64" rx="16" className={S.shadow} />
      <rect x="150" y="42" width="64" height="64" rx="16" className={S.accent} />
      <g
        transform="translate(166 58) scale(1.35)"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
        <circle cx="16.5" cy="7.5" r="1" fill="#fff" />
      </g>
      <path
        d="M206 100 C214 112 222 116 230 114"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={S.mutedLine}
      />
      <rect x="224" y="106" width="72" height="26" rx="13" className={S.shadow} />
      <DataSheet x="222" y="102" width="72" height="26" rx="13" />
      <circle cx="235" cy="115" r="3" strokeWidth="1.5" className={S.accentLine} />
      <text x="243" y="119" className="fill-muted-foreground font-mono text-xs">
        sk_…
      </text>
      <circle cx="215" cy="45" r="12" className={S.shadow} />
      <circle cx="214" cy="42" r="12" className="fill-background" />
      <circle cx="214" cy="42" r="12" strokeWidth="1" className="fill-card stroke-border" />
      <path
        d="M214 37v10M209 42h10"
        strokeWidth="2"
        strokeLinecap="round"
        className={S.accentLine}
      />
    </DataScene>
  )
}
