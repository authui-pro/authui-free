import type { ComponentProps } from "react"

import { PlanIsoWin } from "./billing-pricing-iso-parts"
import { Face, SsoIsoScene } from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file fba75a85 · MIT License · https://authui.pro/license

/** Isometric: three blue buildings and an orange block on one slab, the Team plan. */
export function PlanTeamCampusIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SsoIsoScene box={[12, 2, 136, 114]} className={className} {...props}>
      <Face tone="gl" points="20.8,80 80,114.2 80,109.7 20.8,75.5" />
      <Face tone="gr" points="139.2,80 80,114.2 80,109.7 139.2,75.5" />
      <Face tone="gt" points="80,41.3 139.2,75.5 80,109.7 20.8,75.5" />
      <Face tone="l" points="64.4,59.3 80,68.3 80,26.9 64.4,17.9" />
      <Face tone="r" points="95.6,59.3 80,68.3 80,26.9 95.6,17.9" />
      <Face tone="top" points="80,8.9 95.6,17.9 80,26.9 64.4,17.9" />
      <PlanIsoWin points="65.8,30.2 70.8,33.1 70.8,28.4 65.8,25.5" />
      <PlanIsoWin points="65.8,41.7 70.8,44.6 70.8,39.9 65.8,37" />
      <PlanIsoWin points="65.8,53.2 70.8,56.1 70.8,51.4 65.8,48.5" />
      <PlanIsoWin points="73.6,34.7 78.6,37.6 78.6,32.9 73.6,30" />
      <PlanIsoWin points="73.6,46.2 78.6,49.1 78.6,44.4 73.6,41.5" />
      <PlanIsoWin points="73.6,57.7 78.6,60.6 78.6,55.9 73.6,53" />
      <PlanIsoWin points="94.2,30.2 89.2,33.1 89.2,28.4 94.2,25.5" />
      <PlanIsoWin points="94.2,41.7 89.2,44.6 89.2,39.9 94.2,37" />
      <PlanIsoWin points="94.2,53.2 89.2,56.1 89.2,51.4 94.2,48.5" />
      <PlanIsoWin points="86.4,34.7 81.4,37.6 81.4,32.9 86.4,30" />
      <PlanIsoWin points="86.4,46.2 81.4,49.1 81.4,44.4 86.4,41.5" />
      <PlanIsoWin points="86.4,57.7 81.4,60.6 81.4,55.9 86.4,53" />
      <Face tone="l" points="94,76.4 108.1,84.5 108.1,57.5 94,49.4" />
      <Face tone="r" points="122.1,76.4 108.1,84.5 108.1,57.5 122.1,49.4" />
      <Face tone="top" points="108.1,41.3 122.1,49.4 108.1,57.5 94,49.4" />
      <PlanIsoWin points="95,60.4 100,63.2 100,58.6 95,55.7" />
      <PlanIsoWin points="95,70.8 100,73.6 100,69 95,66.1" />
      <PlanIsoWin points="102.1,64.4 107,67.3 107,62.6 102.1,59.7" />
      <PlanIsoWin points="102.1,74.8 107,77.7 107,73 102.1,70.1" />
      <PlanIsoWin points="121.1,60.4 116.1,63.2 116.1,58.6 121.1,55.7" />
      <PlanIsoWin points="121.1,70.8 116.1,73.6 116.1,69 121.1,66.1" />
      <PlanIsoWin points="114.1,64.4 109.1,67.3 109.1,62.6 114.1,59.7" />
      <PlanIsoWin points="114.1,74.8 109.1,77.7 109.1,73 114.1,70.1" />
      <Face tone="l" points="39.5,75.5 53.5,83.6 53.5,62 39.5,53.9" />
      <Face tone="r" points="67.5,75.5 53.5,83.6 53.5,62 67.5,53.9" />
      <Face tone="top" points="53.5,45.8 67.5,53.9 53.5,62 39.5,53.9" />
      <PlanIsoWin points="40.5,68 45.5,70.9 45.5,66.2 40.5,63.3" />
      <PlanIsoWin points="47.5,72 52.5,74.9 52.5,70.2 47.5,67.4" />
      <PlanIsoWin points="66.5,68 61.5,70.9 61.5,66.2 66.5,63.3" />
      <PlanIsoWin points="59.5,72 54.5,74.9 54.5,70.2 59.5,67.4" />
      <Face tone="al" points="66,89 80,97.1 80,84.5 66,76.4" />
      <Face tone="ar" points="94,89 80,97.1 80,84.5 94,76.4" />
      <Face tone="at" points="80,68.3 94,76.4 80,84.5 66,76.4" />
    </SsoIsoScene>
  )
}
