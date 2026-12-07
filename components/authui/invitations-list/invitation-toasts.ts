import { formatSeats } from "../teams-kit/format"
import { showTeamsToast } from "../teams-kit/teams-toast"
import type { Seats } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file 608d29da · MIT License · https://authui.pro/license

/**
 * "Invitation for ava@example.com revoked · 13 of 15 seats used", with Undo when `onUndo` is
 * given (sonner; mount `TeamsToaster` once).
 */
export function showInvitationRevokedToast(
  emails: readonly string[],
  { seats, onUndo, duration }: { seats?: Seats; onUndo?: () => void; duration?: number } = {},
) {
  return showTeamsToast({
    title:
      emails.length === 1
        ? `Invitation for ${emails[0]!} revoked`
        : `${String(emails.length)} invitations revoked`,
    description: seats && formatSeats(seats.used + (seats.pending ?? 0), seats.total),
    tone: "info",
    duration,
    action: onUndo && { label: "Undo", onClick: onUndo },
  })
}

/** "Invitation resent to finance@example.com · Expires Dec 6, 2026". */
export function showInvitationsResentToast(
  emails: readonly string[],
  { expiresOn, duration }: { expiresOn?: string; duration?: number } = {},
) {
  return showTeamsToast({
    title:
      emails.length === 1
        ? `Invitation resent to ${emails[0]!}`
        : `${String(emails.length)} invitations resent`,
    description: expiresOn && `Expires ${expiresOn}`,
    duration,
  })
}
