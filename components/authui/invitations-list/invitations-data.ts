import { formatDay, formatRelativeDays, type DateFormat } from "../teams-kit/format"
import type { DateInput, Invitation, Person } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file f89289d7 · MIT License · https://authui.pro/license

/** An invitation as the lists show it. */
export interface InvitationRow extends Invitation {
  /** The invitation's own join link ("Copy invite link"). */
  link?: string
  /** Sent again (a new email and expiry): "resent today". */
  resentAt?: DateInput
  acceptedAt?: DateInput
  revokedAt?: DateInput
  /** Who revoked it ("Jordan Doe"; your own name shows as "you"). */
  revokedBy?: string
}

/** Who sent invitations (avatar by name). */
export type Inviter = Pick<Person, "name"> & { avatarUrl?: string | null }

const time = (value: DateInput) => new Date(value).getTime()

/** Expired: marked so, or pending past its expiry. */
export function isExpired(row: InvitationRow, now: DateInput) {
  return (
    row.status === "expired" ||
    (row.status === "pending" && row.expiresAt !== undefined && time(row.expiresAt) <= time(now))
  )
}

/** Pending and expired invitations, apart (accepted, revoked and declined ones are left out). */
export function splitInvitations(rows: readonly InvitationRow[], now: DateInput) {
  const pending: InvitationRow[] = []
  const expired: InvitationRow[] = []
  for (const row of rows) {
    if (isExpired(row, now)) expired.push(row)
    else if (row.status === "pending") pending.push(row)
  }
  return { pending, expired }
}

/** "sent Nov 27", "resent today". */
export function sentWords(row: InvitationRow, now: DateInput, format: DateFormat = {}) {
  if (row.resentAt !== undefined) return `resent ${formatRelativeDays(row.resentAt, now)}`
  return row.sentAt === undefined ? "" : `sent ${formatDay(row.sentAt, format)}`
}

/** "by Sam Lee", "by you". */
export function byWords(invitedBy: string | undefined, you: string | undefined) {
  if (!invitedBy) return ""
  return `by ${invitedBy === you ? "you" : invitedBy}`
}

/** "ava@example.com", "2 invitations". */
export function invitationsWord(emails: readonly string[]) {
  return emails.length === 1 ? emails[0]! : `${String(emails.length)} invitations`
}
