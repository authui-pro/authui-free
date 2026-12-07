import type { ComponentProps } from "react"

import { InkScene } from "./password-reset-ink-parts"
import { TEAM_INK_BLOB, TEAM_INK_TEXT, TeamInkCircle, TeamInkRect } from "./teams-ink-b-parts"

// Copyright (c) 2026 AuthUI · shared file 34ffb470 · MIT License · https://authui.pro/license

/** One inked seat badge: a card with a head and a name line, from (x, 34). */
function SeatBadge({ x }: { x: number }) {
  return (
    <>
      <TeamInkRect x={x} y="34" width="40" height="54" rx="7" />
      <TeamInkCircle cx={x + 20} cy="54" r="8" tone="tint" strokeWidth={2} />
      <path d={`M${x + 10} 76H${x + 30}`} strokeWidth={2} />
    </>
  )
}

/** Three inked seat badges on a yellow blob, every seat taken: a 15 of 15 pill above them. */
export function SeatsFullBadgesInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene width={200} height={124} className={className} {...props}>
      <path
        d="M58 30C90 14 150 18 160 48C170 80 140 104 100 104C62 104 36 86 38 62C40 46 46 36 58 30Z"
        className={TEAM_INK_BLOB}
      />
      <SeatBadge x={34} />
      <SeatBadge x={82} />
      <SeatBadge x={130} />
      <TeamInkRect x="114" y="8" width="76" height="22" rx="11" strokeWidth={2} />
      <text x="152" y="23.5" textAnchor="middle" className={TEAM_INK_TEXT}>
        15 of 15
      </text>
      <path d="M18 104H184" />
    </InkScene>
  )
}
