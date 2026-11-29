import type { ComponentProps } from "react"

import { AiTonalScene, QUOTA_TONE as Q, TONAL_CLOUD, sparkle } from "./ai-usage-a-parts"

// Copyright (c) 2026 AuthUI · shared file 51618a0a · MIT License · https://authui.pro/license

/** Tonal: a deep green circle with an up arrow beside a stack of peach coins: upgrade the plan. */
export function ProUpgradeTonalArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <AiTonalScene className={className} {...props}>
      <path d={TONAL_CLOUD} className={Q.blob} />
      <circle cx="96" cy="62" r="32" className={Q.deep} />
      <path d="M96 80V46M83 59 96 46 109 59" strokeWidth={7} className={Q.blobLine} />
      <rect x="128" y="94" width="34" height="10" rx="5" className={Q.peach} />
      <rect x="132" y="82" width="34" height="10" rx="5" className={Q.peach} />
      <rect x="126" y="70" width="34" height="10" rx="5" className={Q.peach} />
      <circle cx="50" cy="36" r="8" className={Q.mint} />
      <path d={sparkle(150, 28, 8)} className={Q.deep} />
    </AiTonalScene>
  )
}
