import type { ComponentProps } from "react"

import { PlanIsoWin } from "./billing-pricing-iso-parts"
import { Face, SsoIsoScene } from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file 7c195ae7 · MIT License · https://authui.pro/license

/** Isometric: a blue tower with periwinkle windows on a grey slab, the Pro plan. */
export function PlanProTowerIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SsoIsoScene box={[12, 2, 136, 114]} className={className} {...props}>
      <Face tone="gl" points="19,70 80,105.2 80,99.7 19,64.5" />
      <Face tone="gr" points="141,70 80,105.2 80,99.7 141,64.5" />
      <Face tone="gt" points="80,29.3 141,64.5 80,99.7 19,64.5" />
      <Face tone="l" points="57.1,64.5 80,77.7 80,33.7 57.1,20.5" />
      <Face tone="r" points="102.9,64.5 80,77.7 80,33.7 102.9,20.5" />
      <Face tone="top" points="80,7.3 102.9,20.5 80,33.7 57.1,20.5" />
      <PlanIsoWin points="59.8,34.3 65.9,37.8 65.9,32.1 59.8,28.5" />
      <PlanIsoWin points="59.8,46.5 65.9,50 65.9,44.3 59.8,40.8" />
      <PlanIsoWin points="59.8,58.7 65.9,62.2 65.9,56.5 59.8,53" />
      <PlanIsoWin points="71.2,40.9 77.3,44.4 77.3,38.7 71.2,35.1" />
      <PlanIsoWin points="71.2,53.1 77.3,56.6 77.3,50.9 71.2,47.4" />
      <PlanIsoWin points="71.2,65.3 77.3,68.8 77.3,63.1 71.2,59.6" />
      <PlanIsoWin points="100.2,34.3 94.1,37.8 94.1,32.1 100.2,28.5" />
      <PlanIsoWin points="100.2,46.5 94.1,50 94.1,44.3 100.2,40.8" />
      <PlanIsoWin points="100.2,58.7 94.1,62.2 94.1,56.5 100.2,53" />
      <PlanIsoWin points="88.8,40.9 82.7,44.4 82.7,38.7 88.8,35.1" />
      <PlanIsoWin points="88.8,53.1 82.7,56.6 82.7,50.9 88.8,47.4" />
      <PlanIsoWin points="88.8,65.3 82.7,68.8 82.7,63.1 88.8,59.6" />
    </SsoIsoScene>
  )
}
