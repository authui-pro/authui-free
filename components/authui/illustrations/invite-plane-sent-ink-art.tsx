import type { ComponentProps } from "react"

import { TeamsInkPlate, TeamsInkScene, TeamsInkSpot, ring } from "./teams-ink-a-parts"

// Copyright (c) 2026 AuthUI · shared file c499eee3 · MIT License · https://authui.pro/license

/** Ink: a paper plane flying off a dashed trail past a yellow sun: the invites are sent. */
export function InvitePlaneSentInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TeamsInkScene w={200} h={124} className={className} {...props}>
      <TeamsInkSpot d={ring(132, 50, 30)} />
      <TeamsInkSpot soft d={ring(40, 96, 6)} />
      <path d="M26 100C52 96 70 84 84 70" strokeWidth="1.6" strokeDasharray="4 5" />
      <TeamsInkPlate d="M88 66L168 26L142 98L122 78Z" />
      <TeamsInkPlate d="M122 78L168 26L112 92Z" tone="paper" />
      <path d="M112 92L118 80M18 112H184" />
      <path d="M176 58l8 2M172 72l7 6" strokeWidth="1.6" />
    </TeamsInkScene>
  )
}
