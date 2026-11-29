import type { ComponentProps } from "react"

import { DATA_SCENE as S, DataScene, DataSheet } from "./data-scene-parts"

// Copyright (c) 2026 AuthUI · shared file 7744becc · MIT License · https://authui.pro/license

const CHECK_ROWS = [
  [90, 78],
  [110, 58],
] as const

/** A sheet with a blue building tile and two checked rows, SCIM and 99.9% SLA chips around it. */
export function EnterpriseSheetSceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <DataScene width={230} height={144} viewBox="36 0 240 150" className={className} {...props}>
      <rect x="50" y="26" width="172" height="110" rx="14" className={S.shadow} />
      <DataSheet x="48.5" y="16.5" width="173" height="111" rx="14" />
      <rect x="64" y="32" width="38" height="38" rx="11" className={S.accent} />
      <g
        transform="translate(73 41) scale(0.83)"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
      </g>
      <rect x="112" y="38" width="62" height="7" rx="3.5" className="fill-foreground/15" />
      <rect x="112" y="52" width="44" height="6" rx="3" className={S.skeleton} />
      {CHECK_ROWS.map(([y, w]) => (
        <g key={y}>
          <circle cx="72" cy={y} r="8" className="fill-emerald-500/18" />
          <path
            d={`M68.5 ${y + 0.2}l2.4 2.4 4.4-4.6`}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="stroke-emerald-600 dark:stroke-emerald-400"
          />
          <rect x="88" y={y - 3} width={w} height="6" rx="3" className={S.skeleton} />
        </g>
      ))}
      <g transform="translate(184 4)">
        <rect width="80" height="30" rx="15" className="fill-background" />
        <rect
          x="0.5"
          y="0.5"
          width="79"
          height="29"
          rx="14.5"
          className="fill-card stroke-border"
        />
        <circle cx="17" cy="15" r="4" className="fill-emerald-500 dark:fill-emerald-400" />
        <text x="27" y="20.5" className="fill-foreground text-[16px] font-semibold">
          SCIM
        </text>
      </g>
      <g transform="translate(136 114)">
        <rect width="132" height="30" rx="15" className="fill-background" />
        <rect
          x="0.5"
          y="0.5"
          width="131"
          height="29"
          rx="14.5"
          className="fill-card stroke-border"
        />
        <g
          transform="translate(14 7) scale(0.67)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={S.accentLine}
        >
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
          <path d="m9 12 2 2 4-4" />
        </g>
        <text x="36" y="20.5" className="fill-foreground text-[16px] font-semibold">
          99.9% SLA
        </text>
      </g>
    </DataScene>
  )
}
