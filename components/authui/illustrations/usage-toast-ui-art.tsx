import type { ComponentProps } from "react"

import { AIU, AiUsageArtSvg, Surface } from "./ai-usage-b-parts"

// Copyright (c) 2026 AuthUI · shared file ed495600 · MIT License · https://authui.pro/license

/** UI fragments: a usage meter at 82% behind a "82% used" toast with an amber dot. */
export function UsageToastUiArt(props: ComponentProps<"div">) {
  return (
    <AiUsageArtSvg width={140} height={64} viewBox="0 0 140 64" {...props}>
      <Surface x="16" y="1" width="122" height="34" rx="8" className="fill-card stroke-border" />
      <rect
        x="26"
        y="9"
        width="40"
        height="5"
        rx="2.5"
        opacity="0.5"
        className="fill-muted-foreground"
      />
      <rect
        x="26"
        y="20"
        width="102"
        height="7"
        rx="3.5"
        strokeWidth="0.8"
        className="fill-muted stroke-border"
      />
      <rect x="26" y="20" width="84" height="7" rx="3.5" className={AIU.warn} />
      <rect
        x="106"
        y="16"
        width="2"
        height="15"
        rx="1"
        opacity="0.7"
        className="fill-muted-foreground"
      />
      <Surface x="1" y="31" width="118" height="32" rx="8" className="fill-card stroke-border" />
      <circle cx="17" cy="47" r="7" className={AIU.warnBg} />
      <circle cx="17" cy="47" r="3" className={AIU.warn} />
      <text x="31" y="51.5" className="fill-foreground text-xs font-semibold">
        82% used
      </text>
      <path d="M102 43l6 6M108 43l-6 6" strokeWidth="1.6" className="stroke-muted-foreground" />
    </AiUsageArtSvg>
  )
}
