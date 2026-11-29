import type { ComponentProps } from "react"

import { IsoBadge, IsoGlyph, TeamGateIso } from "./ai-models-b-parts"
import { SsoIsoScene } from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file 6d69de67 · MIT License · https://authui.pro/license

/** Isometric: the Team gate with every cube past it and a green check badge: Team is on. */
export function TeamOnIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SsoIsoScene box={[32, -8, 204, 144]} className={className} {...props}>
      <TeamGateIso />
      <IsoBadge cx={64} cy={14} r={16} ok />
      <IsoGlyph ok d="M57 14.5l5 5 9-9.5" />
    </SsoIsoScene>
  )
}
