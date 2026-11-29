import type { ComponentProps } from "react"

import { AIU, AiUsageArtSvg, Surface } from "./ai-usage-b-parts"

// Copyright (c) 2026 AuthUI · shared file 15100b7e · MIT License · https://authui.pro/license

/** UI fragments: "Pro · 2,000" switched off, "Team · 10,000" switched on with a meter, a "Pooled" chip. */
export function TeamPlanSwitchUiArt(props: ComponentProps<"div">) {
  return (
    <AiUsageArtSvg width={200} height={128} viewBox="0 0 200 128" {...props}>
      <Surface x="20" y="10" width="160" height="40" rx="8" className="fill-card stroke-border" />
      <text x="32" y="34.5" className="fill-muted-foreground text-xs font-medium">
        Pro · 2,000
      </text>
      <rect x="146" y="23.5" width="22" height="13" rx="6.5" className="fill-input" />
      <circle cx="152.5" cy="30" r="4.5" className="dark:fill-foreground fill-white" />
      <Surface
        x="20"
        y="58"
        width="160"
        height="48"
        rx="8"
        strokeWidth="1.5"
        className="fill-card stroke-foreground"
      />
      <text x="32" y="78" className="fill-foreground text-xs font-semibold">
        Team · 10,000
      </text>
      <rect
        x="32"
        y="88"
        width="136"
        height="6"
        rx="3"
        strokeWidth="0.8"
        className="fill-muted stroke-border"
      />
      <rect x="32" y="88" width="22" height="6" rx="3" className="fill-foreground" />
      <rect x="146" y="68" width="22" height="13" rx="6.5" className="fill-primary" />
      <circle cx="161.5" cy="74.5" r="4.5" className="fill-primary-foreground" />
      <path
        d="M186 54Q186 60 192 60 186 60 186 66 186 60 180 60 186 60 186 54Z"
        className={AIU.tint}
      />
      <Surface x="128" y="100" width="64" height="24" rx="8" className="fill-card stroke-border" />
      <path d="M138 112l3 3 6-6" strokeWidth="2" className={AIU.okStroke} />
      <text x="152" y="116" className="fill-foreground text-xs font-medium">
        Pooled
      </text>
    </AiUsageArtSvg>
  )
}
