import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import { Face, ISO_ACC_STROKE } from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file b8fd369c · MIT License · https://authui.pro/license

/** Isometric: three blocks on a slab, the tallest in the middle with a flag on it: your default. */
export function WorkspaceFlagIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg viewBox="-113.9 -20 271.1 175" width="244" height="158" fill="none" className="block">
        <Face tone="gt" points="0.0,-8.0 147.2,77.0 43.3,137.0 -103.9,52.0" />
        <Face tone="gl" points="-103.9,52.0 43.3,137.0 43.3,145.0 -103.9,60.0" />
        <Face tone="gr" points="147.2,77.0 43.3,137.0 43.3,145.0 147.2,85.0" />
        <Face tone="top" points="-22.5,7.0 10.4,26.0 -22.5,45.0 -55.4,26.0" />
        <Face tone="l" points="-55.4,26.0 -22.5,45.0 -22.5,57.0 -55.4,38.0" />
        <Face tone="r" points="10.4,26.0 -22.5,45.0 -22.5,57.0 10.4,38.0" />
        <Face tone="top" points="22.5,15.0 55.4,34.0 22.5,53.0 -10.4,34.0" />
        <Face tone="l" points="-10.4,34.0 22.5,53.0 22.5,83.0 -10.4,64.0" />
        <Face tone="r" points="55.4,34.0 22.5,53.0 22.5,83.0 55.4,64.0" />
        <Face tone="top" points="67.5,59.0 100.5,78.0 67.5,97.0 34.6,78.0" />
        <Face tone="l" points="34.6,78.0 67.5,97.0 67.5,109.0 34.6,90.0" />
        <Face tone="r" points="100.5,78.0 67.5,97.0 67.5,109.0 100.5,90.0" />
        <path d="M22.5 34 V-6" strokeWidth="2" strokeLinecap="round" className={ISO_ACC_STROKE} />
        <Face tone="al" points="22.5,-6.0 46.5,0.0 22.5,8.0" />
      </svg>
    </SceneRoot>
  )
}
