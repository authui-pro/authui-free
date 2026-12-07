import type { Member, Person, Role, Seats } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file a51e9c2f · MIT License · https://authui.pro/license

/** A member as the table and the list show them. */
export interface MemberRow extends Member {
  /**
   * The directory that manages them (SCIM), e.g. "Okta": a suspended member is reactivated there,
   * so the app can't change their role.
   */
  directory?: string | null
  /** Guests: the projects shared with them (shown in place of teams). */
  projects?: readonly string[]
}

/** Change the role of one member or several. */
export interface ChangeRoleInput {
  memberIds: readonly string[]
  role: Role
}

/** Add one member or several to a team. */
export interface AddToTeamInput {
  memberIds: readonly string[]
  team: string
}

/** Remove one member or several; their projects and files move to `transferTo` (a member id). */
export interface RemoveMembersInput {
  memberIds: readonly string[]
  transferTo?: string
}

/** Invite people by email with one role (a guest takes no seat). */
export interface InviteInput {
  emails: readonly string[]
  role: Role
}

/** Someone who asked to join: "Zoe Martin has asked to join". */
export type JoinRequestPerson = Pick<Person, "name">

/** Whether a name or email contains the search text (case-insensitive). */
export function matchesQuery(person: Pick<Person, "name" | "email">, query: string) {
  const text = query.trim().toLowerCase()
  return (
    !text || person.name.toLowerCase().includes(text) || person.email.toLowerCase().includes(text)
  )
}

/** A suspended member whose directory owns them: the app can't change their role. */
export const directoryLocked = (member: MemberRow) =>
  member.status === "suspended" && Boolean(member.directory)

/** "Omar Haddad, Diego Ruiz and Ben Okafor". */
export function namesOf(people: readonly Pick<Person, "name">[]) {
  const names = people.map((person) => person.name)
  return names.length < 2
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names.at(-1)!}`
}

/** Seats after local changes: `removed` members free theirs, `invited` hold one each. */
export function seatsAfter(seats: Seats, removed: number, invited: number): Seats {
  return {
    used: Math.max(0, seats.used - removed),
    pending: (seats.pending ?? 0) + invited,
    total: seats.total,
  }
}

/** Free seats left. */
export const freeSeats = (seats: Seats) =>
  Math.max(0, seats.total - seats.used - (seats.pending ?? 0))

/** A plausible email address (one @, a dot after it, no spaces). */
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
