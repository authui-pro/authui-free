import { plural } from "../teams-kit/format"
import { roleLabel } from "../teams-kit/roles"
import type { DateInput, Org, Person, Role } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file 2e04d9fd · MIT License · https://authui.pro/license

/** The organization an invitation is for. */
export type InvitationOrg = Pick<Org, "id" | "name" | "slug"> &
  Partial<Pick<Org, "logoUrl" | "tone" | "plan" | "memberCount">>

/** An invitation as the page behind the email link shows it. */
export interface InvitationDetails {
  id: string
  organization: InvitationOrg
  /** The address it was sent to (kai@example.com). */
  email: string
  /** The invitee's account, when one exists (its picture in "another account"). */
  invitee?: { name?: string; avatarUrl?: string | null } | null
  role: Role
  /** Who sent it: "Sam Lee (sam@example.com)"; `role` shows in the split card. */
  invitedBy: Pick<Person, "name" | "email"> & { avatarUrl?: string | null; role?: Role }
  /** Their note from the email. */
  message?: string | null
  /** Teams the person joins on accepting. */
  teams?: readonly string[]
  sentAt?: DateInput
  expiresAt?: DateInput
  /** "pending" (default), "expired" or "revoked" (when and by whom: `revokedAt`, `revokedBy`). */
  status?: "pending" | "expired" | "revoked"
  revokedAt?: DateInput
  revokedBy?: string
  /** The organization signs in with SSO: "Example Inc. uses Okta for @example.com sign-in." */
  sso?: { provider: string; domain?: string } | null
}

/** An account signed in on this device. */
export interface SignedInAccount {
  email: string
  name?: string
  avatarUrl?: string | null
}

/** What `onAccept` / `onDecline` / `onRequestInvite` get. */
export interface InvitationInput {
  invitationId: string
}

/** Same address, ignoring case and spaces. */
export function sameEmail(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

/** "a Member", "an Admin", "Billing" (as in "join as …"). */
export function asRole(role: Role) {
  const label = roleLabel(role)
  if (role === "billing") return label
  return /^[AEIOU]/.test(label) ? `an ${label}` : `a ${label}`
}

/** "the Engineering team", "the Engineering and Design teams". */
export function teamsPhrase(teams: readonly string[]) {
  if (teams.length === 1) return `the ${teams[0]!} team`
  return `the ${teams.slice(0, -1).join(", ")} and ${teams.at(-1)!} teams`
}

/** "12 members · Team plan" (what's known of it). */
export function orgLine(org: Pick<Org, "plan" | "memberCount">) {
  return [
    org.memberCount === undefined ? "" : plural(org.memberCount, "member"),
    org.plan ? `${org.plan} plan` : "",
  ]
    .filter(Boolean)
    .join(" · ")
}

/** A sentence ending with the name: "… Example Inc." gets no second period. */
export function endSentence(text: string) {
  return text.endsWith(".") ? text : `${text}.`
}

const ROLE_NOTES: Record<Role, string> = {
  owner: "Owners have full control, billing included.",
  admin: "Admins manage members, teams and SSO.",
  member: "Members use the app and create projects.",
  billing: "Billing covers invoices and payment only.",
  viewer: "Viewers see projects but don’t change them.",
  guest: "Guests see only the projects shared with them.",
}

/** What the role can do, as one sentence: "Members use the app and create projects." */
export function roleNote(role: Role) {
  return ROLE_NOTES[role]
}
