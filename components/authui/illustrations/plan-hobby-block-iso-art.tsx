import type { ComponentProps } from "react"

import { Face, SsoIsoScene } from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file 19ac458d · MIT License · https://authui.pro/license

/** Isometric: one small blue block on a grey slab, the Hobby plan. */
export function PlanHobbyBlockIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SsoIsoScene box={[12, 2, 136, 114]} className={className} {...props}>
      <Face tone="gl" points="19,62 80,97.2 80,91.7 19,56.5" />
      <Face tone="gr" points="141,62 80,97.2 80,91.7 141,56.5" />
      <Face tone="gt" points="80,21.3 141,56.5 80,91.7 19,56.5" />
      <Face tone="l" points="60.9,56.5 80,67.5 80,45.5 60.9,34.5" />
      <Face tone="r" points="99.1,56.5 80,67.5 80,45.5 99.1,34.5" />
      <Face tone="top" points="80,23.5 99.1,34.5 80,45.5 60.9,34.5" />
    </SsoIsoScene>
  )
}
