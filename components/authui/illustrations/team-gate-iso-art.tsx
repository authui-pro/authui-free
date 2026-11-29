import type { ComponentProps } from "react"

import { TeamGateIso } from "./ai-models-b-parts"
import { SsoIsoScene } from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file afc83e02 · MIT License · https://authui.pro/license

/**
 * Isometric: a periwinkle gate on a grey slab, two cubes waiting in front of it, two cubes and an
 * orange crate already past it: what the Team plan lets through.
 */
export function TeamGateIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SsoIsoScene box={[32, -8, 204, 144]} className={className} {...props}>
      <TeamGateIso outside />
    </SsoIsoScene>
  )
}
