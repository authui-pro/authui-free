import { formatDate, plural, type DateFormat } from "../teams-kit/format"
import { roleLabel } from "../teams-kit/roles"
import { showTeamsToast } from "../teams-kit/teams-toast"
import type { DateInput, Org, Person, Role } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file d012c54d · MIT License · https://authui.pro/license

/** The id of the personal account (outside any organization) in `onSwitch` and `currentId`. */
export const PERSONAL = "personal"

/** Switching to the organization needs its identity provider ("Okta", "acme-labs.okta.com"). */
export interface SwitcherSso {
  provider: string
  /** Where the sign-in goes: "acme-labs.okta.com". */
  domain?: string
}

/** One organization the person belongs to. */
export interface SwitcherOrganization extends Pick<
  Org,
  "id" | "name" | "slug" | "logoUrl" | "tone" | "plan" | "memberCount" | "role"
> {
  /** A few members for an avatar stack (the rest are counted from `memberCount`). */
  members?: readonly Pick<Person, "id" | "name" | "avatarUrl">[]
  /** When the person last opened it. */
  lastOpenedAt?: DateInput | null
  /** It requires single sign-on: switching starts with that sign-in. */
  sso?: SwitcherSso | null
  /** Deletion is scheduled: it can be restored until then. */
  restoreUntil?: DateInput | null
}

/** The signed-in person: their personal account. */
export interface SwitcherPerson extends Pick<Person, "name" | "email" | "avatarUrl"> {
  /** When they last opened their personal account. */
  lastOpenedAt?: DateInput | null
}

/** An invitation to join another organization. */
export interface OrgInvitation {
  id: string
  organization: Pick<Org, "id" | "name" | "slug" | "logoUrl" | "tone" | "plan" | "memberCount">
  /** The role they get on accepting. */
  role: Role
  invitedBy?: Pick<Person, "name" | "avatarUrl"> | null
  expiresAt?: DateInput | null
}

/** Which parts of an organization's muted line show. */
export interface MetaParts {
  plan?: boolean
  members?: boolean
  role?: boolean
  /** "Team plan" instead of "Team". */
  planWord?: boolean
}

/** "Team · 12 members · Owner" (only the parts asked for and known). */
export function orgMeta(
  org: Pick<Org, "plan" | "memberCount" | "role">,
  { plan, members, role, planWord }: MetaParts,
) {
  return [
    plan && org.plan ? (planWord ? `${org.plan} plan` : org.plan) : "",
    members && org.memberCount !== undefined ? plural(org.memberCount, "member") : "",
    role && org.role ? roleLabel(org.role) : "",
  ]
    .filter(Boolean)
    .join(" · ")
}

/** "Last opened today" or "Nov 24, 2026". */
export function lastOpened(value: DateInput, now: DateInput, format: DateFormat = {}) {
  const day = formatDate(value, format)
  return day === formatDate(now, format) ? "Last opened today" : day
}

/** `org` with its address: "app.example.com/acme-labs" (or the slug alone). */
export const orgAddress = (org: Pick<Org, "slug">, baseUrl?: string) =>
  baseUrl ? `${baseUrl.replace(/\/+$/, "")}/${org.slug}` : org.slug

/** "a Member", "an Admin". */
const withArticle = (word: string) => `${/^[aeiou]/i.test(word) ? "an" : "a"} ${word}`

interface ToastTiming {
  duration?: number
}

/** "Switched to Acme Labs" (sonner; mount `TeamsToaster` once). `null` = the personal account. */
export function showSwitchedToast(name: string | null, { duration }: ToastTiming = {}) {
  return name === null
    ? showTeamsToast({ title: "Switched to your personal account", duration })
    : showTeamsToast({
        title: `Switched to ${name}`,
        description: "Your role and plan follow the organization.",
        duration,
      })
}

/** "Example Labs created": call it after your Create organization flow. */
export function showOrganizationCreatedToast(name: string, { duration }: ToastTiming = {}) {
  return showTeamsToast({ title: `${name} created`, description: "You’re the owner.", duration })
}

/** "You joined Varga Agency as a Member". */
export function showJoinedToast(name: string, role: Role, { duration }: ToastTiming = {}) {
  return showTeamsToast({
    title: `You joined ${name}`,
    description: `as ${withArticle(roleLabel(role))}`,
    duration,
  })
}

/** "Invitation declined · Varga Agency", with Undo when `onUndo` is given. */
export function showInvitationDeclinedToast(
  name: string,
  { onUndo, duration }: ToastTiming & { onUndo?: () => void } = {},
) {
  return showTeamsToast({
    title: "Invitation declined",
    description: name,
    duration,
    action: onUndo && { label: "Undo", onClick: onUndo },
  })
}

/** "Side Project restored". */
export function showRestoredToast(name: string, { duration }: ToastTiming = {}) {
  return showTeamsToast({
    title: `${name} restored`,
    description: "It’s back in your list.",
    duration,
  })
}
