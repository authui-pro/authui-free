import { formatDay, type DateFormat } from "../teams-kit/format"
import type { DateInput, Invitation, Person, Role, Seats, Team } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file ffd44faa · MIT License · https://authui.pro/license

/** Someone already in the organization: their address shows "· member". */
export type InviteMember = Pick<Person, "name" | "email"> & {
  avatarUrl?: string | null
  role?: Role
}

/** A pending invitation: its address shows "· invited" (with Resend). */
export type PendingInvite = Pick<Invitation, "email"> & {
  invitedBy?: string
  sentAt?: DateInput
  person?: Pick<Person, "name"> & { avatarUrl?: string | null }
}

/** An account your app knows (for the avatar of an address that isn't a member yet). */
export type KnownPerson = Pick<Person, "name" | "email"> & { avatarUrl?: string | null }

/** A team the invited people can join right away. */
export type InviteTeam = Pick<Team, "id" | "name" | "visibility">

/** What an address in the field turned out to be. */
export type AddressStatus = "new" | "member" | "invited" | "duplicate" | "invalid"

export interface CheckedAddress {
  email: string
  status: AddressStatus
  /** The account behind it (avatar, name), when known. */
  person?: Pick<Person, "name"> & { avatarUrl?: string | null }
  /** For "member": their role. */
  role?: Role
  /** For "invited": the pending invitation. */
  invitation?: PendingInvite
}

/** One person to invite. */
export interface InviteRecipient {
  email: string
  role: Role
}

/** What `onInvite` gets. */
export interface InviteInput {
  recipients: InviteRecipient[]
  /** Teams they join on accepting. */
  teamIds?: string[]
  /** The personal message of the email. */
  message?: string
}

/** An address your backend couldn't invite: "the address bounced before". */
export interface InviteFailure {
  email: string
  /** Ends "emma@studio.design couldn't be invited: …" ("the address bounced before"). */
  reason?: string
  /** The row's muted line ("Bounced · check the address"). */
  detail?: string
}

/** What `onInvite` may return: the addresses that failed (the rest were sent). */
export interface InviteOutcome {
  failed?: readonly InviteFailure[]
}

/** What the last send did (the "sent" and "1 of 2 sent" views). */
export interface InviteResult {
  sent: readonly InviteRecipient[]
  /** With the role each was invited with, for Try again. */
  failed: readonly (InviteFailure & { role?: Role })[]
  /** Team names of the send, for each row's line ("Member · Engineering"). */
  teamNames?: readonly string[]
}

/** Roles you can invite with, in menu order (Owner never: use Transfer ownership). */
export const INVITE_ROLES: readonly Role[] = ["admin", "member", "billing", "viewer", "guest"]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Splits pasted text (a spreadsheet column, a comma list) into addresses. */
export function splitAddresses(text: string) {
  return text
    .split(/[\s,;]+/)
    .map((part) => part.trim().replace(/^<|>$/g, ""))
    .filter(Boolean)
}

/**
 * Sorts addresses into new, already a member, already invited, listed twice and not an email
 * (case-insensitive), with the account behind each when you know it.
 */
export function checkAddresses(
  emails: readonly string[],
  {
    members = [],
    invitations = [],
    people = [],
  }: {
    members?: readonly InviteMember[]
    invitations?: readonly PendingInvite[]
    people?: readonly KnownPerson[]
  },
): CheckedAddress[] {
  const seen = new Set<string>()
  const find = <T extends { email: string }>(list: readonly T[], email: string) =>
    list.find((item) => item.email.toLowerCase() === email)
  return emails.map((email) => {
    const key = email.toLowerCase()
    if (!EMAIL.test(email)) return { email, status: "invalid" }
    const member = find(members, key)
    const invitation = find(invitations, key)
    const person = member ?? invitation?.person ?? find(people, key)
    if (seen.has(key)) return { email, status: "duplicate", person }
    seen.add(key)
    if (member) return { email, status: "member", person: member, role: member.role }
    if (invitation) return { email, status: "invited", person, invitation }
    return { email, status: "new", person }
  })
}

/** "Mia Chen is already a member. kai@example.com was invited on Nov 27. The duplicate is skipped." */
export function addressesNote(addresses: readonly CheckedAddress[], format: DateFormat = {}) {
  const parts: string[] = []
  for (const address of addresses) {
    if (address.status === "member")
      parts.push(`${address.person?.name ?? address.email} is already a member.`)
    if (address.status === "invited")
      parts.push(
        address.invitation?.sentAt === undefined
          ? `${address.email} is already invited.`
          : `${address.email} was invited on ${formatDay(address.invitation.sentAt, format)}.`,
      )
  }
  const duplicates = addresses.filter((address) => address.status === "duplicate").length
  if (duplicates)
    parts.push(duplicates === 1 ? "The duplicate is skipped." : "Duplicates are skipped.")
  const invalid = addresses.filter((address) => address.status === "invalid").length
  if (invalid)
    parts.push(
      invalid === 1 ? "One entry isn’t an email." : `${String(invalid)} entries aren’t emails.`,
    )
  return parts.join(" ")
}

/** Free seats (pending invitations hold one each); guests never need one. */
export function freeSeats(seats: Seats | undefined) {
  if (!seats) return Infinity
  return Math.max(0, seats.total - seats.used - (seats.pending ?? 0))
}

/** "Send 1 invite", "Send 3 invites". */
export function sendLabel(count: number, word = "invite") {
  return `Send ${count === 0 ? "" : `${String(count)} `}${count === 1 ? word : `${word}s`}`
}
