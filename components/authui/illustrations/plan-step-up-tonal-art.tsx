import type { ComponentProps } from "react"

import { AiTonalScene, QUOTA_TONE as Q, TONAL_CLOUD, sparkle } from "./ai-usage-a-parts"

// Copyright (c) 2026 AuthUI · shared file 357365a2 · MIT License · https://authui.pro/license

/** Tonal: three green steps rising to a deep green one, an arrow curving up: a bigger plan. */
export function PlanStepUpTonalArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <AiTonalScene className={className} {...props}>
      <path d={TONAL_CLOUD} className={Q.blob} />
      <rect x="52" y="88" width="32" height="24" rx="6" className={Q.mint} />
      <rect x="84" y="70" width="32" height="42" rx="6" className={Q.mint} />
      <rect x="116" y="50" width="32" height="62" rx="6" className={Q.deep} />
      <path
        d="M70 66C78 46 96 36 116 34L110 26M116 34 108 41"
        strokeWidth={6}
        className={Q.deepLine}
      />
      <path d={sparkle(132, 30, 8)} className={Q.deep} />
      <circle cx="40" cy="40" r="7" className={Q.peach} />
      <circle cx="166" cy="98" r="4" className={Q.deep} />
    </AiTonalScene>
  )
}
