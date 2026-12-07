import type { Person } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file e3d2d55e · MIT License · https://authui.pro/license

/** Something the person loses by leaving. */
export interface LeaveLoss {
  kind: "team" | "project" | "sign-in" | "role" | "other"
  /** "Design team", "Website redesign", "Example Inc. SSO sign-in". */
  title: string
  /** A muted line under it: "You lead it. An owner or admin picks a new lead." */
  detail?: string
}

/** Where the account comes from, when a directory (SCIM) manages it. */
export interface LeaveDirectory {
  /** "Okta", "Microsoft Entra ID". */
  provider: string
  /** The directory group that gives access: "design-team". */
  group?: string
}

/** A place to continue to after leaving (a personal workspace, another organization). */
export interface LeaveDestination {
  id: string
  title: string
  description?: string
  /** "person" shows `avatarUrl` (or initials), "invitations" a mail icon, "organization" a tile. */
  kind: "person" | "organization" | "invitations"
  avatarUrl?: string | null
  href?: string
}

/** An admin who could become the owner (the only owner can't leave before). */
export type OwnerCandidate = Pick<Person, "id" | "name" | "email" | "avatarUrl"> & {
  /** "Admin · Engineering, Leadership". */
  detail?: string
}

/** What `onLeave` gets. */
export interface LeaveInput {
  organizationId: string
  /** The picked reason, when the form asks for one. */
  reason?: string
}

/** The reasons of the optional "Why are you leaving?" select. */
export const LEAVE_REASONS: readonly string[] = [
  "Moving to another team",
  "Leaving the company",
  "Joined by mistake",
  "Other",
]

/** "A, B or C". */
export function listOf(items: readonly string[], last = "or") {
  if (items.length < 2) return items.join("")
  return `${items.slice(0, -1).join(", ")} ${last} ${items.at(-1)!}`
}

/** "To come back, request to join with your @example.com email or ask an admin." */
export function rejoinSentence(domain: string | null | undefined, after = false) {
  const start = after ? "Left by mistake?" : "To come back,"
  if (domain)
    return after
      ? `${start} Request to join with your @${domain} email or ask an admin.`
      : `${start} request to join with your @${domain} email or ask an admin.`
  return after
    ? `${start} Ask an admin for a new invitation.`
    : `${start} you’ll need a new invitation.`
}

/** "Your account comes from Okta. If IT keeps you in design-team, you’ll be added back…" */
export function directorySentence({ provider, group }: LeaveDirectory) {
  return `Your account comes from ${provider}. If IT keeps you ${
    group ? `in ${group}` : `assigned in ${provider}`
  }, you’ll be added back at the next sync.`
}

/** "You no longer have Design team or Website redesign." (teams, projects and roles only) */
export function lostSentence(
  losses: readonly LeaveLoss[],
  start = "You no longer have",
  last = "or",
) {
  const names = losses.filter((loss) => loss.kind !== "sign-in").map((loss) => loss.title)
  return names.length ? `${start} ${listOf(names, last)}.` : ""
}
