import { formatSeats } from "../teams-kit/format"
import { showTeamsToast } from "../teams-kit/teams-toast"
import type { Seats } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file 3a53b739 · MIT License · https://authui.pro/license

/** "Invitation sent to lucas@example.com · 15 of 15 seats used" (sonner; mount `TeamsToaster` once). */
export function showInvitationsSentToast(
  emails: readonly string[],
  { seats, duration }: { seats?: Seats; duration?: number } = {},
) {
  const taken = seats && seats.used + (seats.pending ?? 0)
  return showTeamsToast({
    title:
      emails.length === 1
        ? `Invitation sent to ${emails[0]!}`
        : `${String(emails.length)} invitations sent`,
    description:
      seats && taken !== undefined
        ? `${formatSeats(taken, seats.total)}${taken >= seats.total ? " · no seats left" : ""}`
        : undefined,
    duration,
  })
}

/** "Invitation resent to kai@example.com". */
export function showInvitationResentToast(email: string, { duration }: { duration?: number } = {}) {
  return showTeamsToast({ title: `Invitation resent to ${email}`, duration })
}
