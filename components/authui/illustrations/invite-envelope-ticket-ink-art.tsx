import type { ComponentProps } from "react"

import {
  TEAMS_INK_TEXT,
  TeamsInkPlate,
  TeamsInkScene,
  TeamsInkSpot,
  ring,
} from "./teams-ink-a-parts"

// Copyright (c) 2026 AuthUI · shared file 71559935 · MIT License · https://authui.pro/license

/** Ink: an open envelope with an Invite ticket rising out of it, over a yellow blob. */
export function InviteEnvelopeTicketInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TeamsInkScene w={200} h={124} className={className} {...props}>
      <TeamsInkSpot d="M70 16C104 2 160 10 166 46C172 84 150 110 108 112C66 114 38 96 40 64C41 40 50 26 70 16Z" />
      <TeamsInkSpot soft d={ring(178, 28, 6)} />
      <TeamsInkPlate d="M46 54L100 22L154 54Z" tone="paper" />
      <TeamsInkPlate d="M50 52H150a6 6 0 0 1 6 6V102a6 6 0 0 1-6 6H50a6 6 0 0 1-6-6V58a6 6 0 0 1 6-6Z" />
      <TeamsInkPlate d="M62 82V62a6 6 0 0 0 0-12V34q0-4 4-4H134q4 0 4 4V50a6 6 0 0 0 0 12V82" />
      <text x="100" y="46" textAnchor="middle" className={TEAMS_INK_TEXT}>
        Invite
      </text>
      <path d="M74 56H126" strokeWidth="1.4" strokeDasharray="3 4" opacity="0.7" />
      <TeamsInkPlate d="M44 64L100 94L156 64V102q0 6-6 6H50q-6 0-6-6Z" />
      <path d="M50 102L84 84M150 102L116 84" strokeWidth="1.4" />
      <path d="M18 114H184" />
      <path d="M170 54l9-4M172 66h10M26 48l-8-4" strokeWidth="1.6" />
    </TeamsInkScene>
  )
}
