import { firstName, plural } from "../teams-kit/format"
import type { Role } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file f7263337 · MIT License · https://authui.pro/license

/** What a role is called, what it can do (one line, a list), what it gives (a toast line). */
export interface RoleInfo {
  label: string
  description: string
  can: readonly string[]
  /** "Can manage members, teams and SSO.": under "Mia Chen is now an Admin". */
  gives: string
  /** What someone with it can do, as verbs ("manage members, teams and SSO"). */
  powers: readonly string[]
}

/** The roles as the role pickers show them (pass your own `roles` to rename or reword). */
export const ROLE_INFO: Record<Role, RoleInfo> = {
  owner: {
    label: "Owner",
    description: "Full control, billing and deleting the organization.",
    can: [
      "Full control of members, teams and SSO",
      "Billing, invoices and the plan",
      "Delete the organization",
    ],
    gives: "Can do everything, billing and deleting included.",
    powers: ["manage members, teams and SSO", "manage billing", "create projects"],
  },
  admin: {
    label: "Admin",
    description: "Manage members, teams and SSO. No billing or deleting.",
    can: ["Invite and remove members", "Manage teams and roles", "Set up SSO and domains"],
    gives: "Can manage members, teams and SSO.",
    powers: ["manage members, teams and SSO", "create projects"],
  },
  member: {
    label: "Member",
    description: "Use the app and create projects.",
    can: ["Create and edit projects", "Join open teams", "Invite guests to their projects"],
    gives: "Can use the app and create projects.",
    powers: ["create projects"],
  },
  billing: {
    label: "Billing",
    description: "Invoices and payment methods only.",
    can: ["See invoices", "Update the payment method", "Change billing details"],
    gives: "Can see invoices and change payment methods.",
    powers: ["manage billing"],
  },
  viewer: {
    label: "Viewer",
    description: "Read only. Can’t create or edit.",
    can: ["See projects they’re added to", "Comment where allowed"],
    gives: "Can see projects but not create or edit.",
    powers: [],
  },
  guest: {
    label: "Guest",
    description: "External. Only projects shared with them.",
    can: ["See only projects shared with them", "Access ends on a set date"],
    gives: "Can see only projects shared with them.",
    powers: [],
  },
}

/** The roles a member can be given, in menu order (Owner moves with Transfer ownership). */
export const PICKABLE_ROLES: readonly Role[] = ["admin", "member", "billing", "viewer"]

/** Why Owner can't be picked. */
export const OWNER_REASON = "Only one owner. Use Transfer ownership instead."
/** Why a member can't become a guest. */
export const GUEST_REASON = "Members can’t become guests. Remove, then invite as a guest."

/** How many people have each role. */
export type RoleCounts = Partial<Record<Role, number>>

/** "2 people", "1 person", "2 guests". */
export function countLabel(role: Role, count: number) {
  return role === "guest" ? plural(count, "guest") : plural(count, "person", "people")
}

/** `counts` after some people moved from one role to another (the block's own changes). */
export function shiftCounts(counts: RoleCounts, moves: readonly { from: Role; to: Role }[]) {
  const next = { ...counts }
  for (const { from, to } of moves) {
    if (next[from] !== undefined) next[from] = Math.max(0, next[from] - 1)
    if (next[to] !== undefined) next[to] = next[to] + 1
  }
  return next
}

/** A role that comes from the identity provider: "Set by Okta group it-admins". */
export interface RoleDirectory {
  /** "Okta", "Microsoft Entra ID". */
  provider: string
  /** The provider's group that sets the role: "it-admins". */
  group: string
}

/** What `onChangeRole` gets. */
export interface RoleChange {
  memberId: string
  role: Role
}

/** "Mia Chen is now an Admin", "Mia Chen now has the Billing role". */
export function roleChangedTitle(name: string, role: Role, roles = ROLE_INFO) {
  const label = roles[role].label
  if (role === "billing") return `${name} now has the ${label} role`
  return `${name} is now ${/^[AEIOU]/.test(label) ? "an" : "a"} ${label}`
}

/** A name at the end of a sentence: "Example Inc." stays, "Acme Labs" gets its period. */
export const endSentence = (text: string) => (text.endsWith(".") ? text : `${text}.`)

/** "a, b and c". */
export function joinList(items: readonly string[]) {
  if (items.length < 2) return items.join("")
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)!}`
}

/** What moving from `from` to `to` takes away and adds, as verbs. */
export function roleDiff(from: Role, to: Role, roles = ROLE_INFO) {
  const before = roles[from].powers
  const after = roles[to].powers
  return {
    lost: before.filter((power) => !after.includes(power)),
    gained: after.filter((power) => !before.includes(power)),
  }
}

/** "Sam can no longer manage members, teams and SSO." / "Sam can now manage billing." */
export function roleDiffSentence(name: string, from: Role, to: Role, roles = ROLE_INFO) {
  const { lost, gained } = roleDiff(from, to, roles)
  const first = firstName(name)
  return [
    lost.length > 0 && `${first} can no longer ${joinList(lost)}.`,
    gained.length > 0 && `${first} can now ${joinList(gained)}.`,
  ]
    .filter(Boolean)
    .join(" ")
}
