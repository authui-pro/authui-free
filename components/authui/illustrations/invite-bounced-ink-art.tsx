import type { ComponentProps } from "react"

import { TeamsInkPlate, TeamsInkScene, TeamsInkSpot, ring, roundRect } from "./teams-ink-a-parts"

// Copyright (c) 2026 AuthUI · shared file 421580d2 · MIT License · https://authui.pro/license

/** Ink: an invite envelope with a warning badge, an arrow bouncing back onto a yellow spot. */
export function InviteBouncedInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TeamsInkScene w={200} h={124} className={className} {...props}>
      <TeamsInkSpot d={ring(64, 58, 30)} />
      <TeamsInkSpot soft d={ring(170, 30, 6)} />
      <TeamsInkPlate d={roundRect(96, 40, 76, 50, 6)} />
      <path d="M96 46L134 70L172 46" />
      <path d="M88 64C70 64 58 72 52 84M52 84l-2-12M52 84l11-4" />
      <TeamsInkPlate d={ring(172, 90, 11)} tone="blob" strokeWidth={2} />
      <path d="M172 84v6M172 95v.5" strokeWidth="2.4" />
      <path d="M18 112H184" />
    </TeamsInkScene>
  )
}
