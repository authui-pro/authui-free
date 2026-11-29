import type { ComponentProps } from "react"

import { AIU, AiUsageArtSvg, Surface } from "./ai-usage-b-parts"

// Copyright (c) 2026 AuthUI · shared file 0ce39d7d · MIT License · https://authui.pro/license

/** UI fragments: a "Team" card with the "Reasoning" option picked and ticked, a card behind it. */
export function TeamOnUiArt(props: ComponentProps<"div">) {
  return (
    <AiUsageArtSvg width={200} height={128} viewBox="0 0 200 128" {...props}>
      <rect x="40" y="30" width="132" height="80" rx="12" className="fill-muted stroke-border" />
      <Surface x="28" y="18" width="132" height="80" rx="12" className="fill-card stroke-border" />
      <rect x="40" y="30" width="44" height="16" rx="8" className={AIU.tintBg} />
      <text x="46" y="42" className={`text-xs font-semibold ${AIU.tint}`}>
        Team
      </text>
      <rect
        x="40"
        y="54"
        width="112"
        height="30"
        rx="8"
        className={`${AIU.tintBg} ${AIU.tintStroke}`}
      />
      <path d="M54 62l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" className={AIU.tint} />
      <text x="66" y="73" className="fill-foreground text-xs font-semibold">
        Reasoning
      </text>
      <circle cx="140" cy="69" r="7" className={AIU.ok} />
      <path d="M136.5 69l2.5 2.5 4.5-5" strokeWidth="2" className="stroke-background" />
      <path
        d="M170 14Q170 22 178 22 170 22 170 30 170 22 162 22 170 22 170 14Z"
        className={AIU.tint}
      />
      <circle cx="22" cy="104" r="5" className={AIU.ok} />
    </AiUsageArtSvg>
  )
}
