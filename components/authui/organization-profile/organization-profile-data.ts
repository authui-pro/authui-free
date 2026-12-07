import type { DateInput, Org } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file 91d0d1d3 · MIT License · https://authui.pro/license

/** The organization as the profile shows it. */
export interface OrganizationProfileValue extends Pick<Org, "id" | "name" | "slug"> {
  logoUrl?: string | null
  tone?: Org["tone"]
  /** Plan name and seat users (the read-only view's "Team · 12 members"). */
  plan?: string
  memberCount?: number
  /** The viewer's role in it ("You're a Member of Example Inc."). */
  role?: Org["role"]
  description?: string | null
  /** A full URL: https://example.com. */
  website?: string | null
  createdAt?: DateInput
  /** Who created it: a name, or "you". */
  createdBy?: string
}

/** What `onSave` gets: only the fields that changed. */
export interface ProfileChanges {
  name?: string
  description?: string
  website?: string
}

/** What `onChangeUrl` gets. */
export interface UrlChangeInput {
  organizationId: string
  slug: string
  previousSlug: string
  /** Old links redirect to the new URL for `redirectDays` (when the form asks). */
  redirect?: boolean
  /** Email everyone in the organization about the new URL (when the form asks). */
  notify?: boolean
}

/** The organization signs in with SSO: a new URL means a new ACS URL at the identity provider. */
export interface ProfileSso {
  /** "Okta", "Microsoft Entra ID". */
  provider: string
  /** The ACS URL for a slug: https://app.example.com/sso/acs/example-hq. */
  acsUrl?: (slug: string) => string
}

/** The form's editable values. */
export interface ProfileDraft {
  name: string
  slug: string
  description: string
  website: string
}

export type ProfileField = keyof ProfileDraft

export const FIELD_LABELS: Record<ProfileField, string> = {
  name: "name",
  slug: "URL",
  description: "description",
  website: "website",
}

export const DESCRIPTION_MAX = 160

/** The form's values of an organization. */
export function draftOf(organization: OrganizationProfileValue): ProfileDraft {
  return {
    name: organization.name,
    slug: organization.slug,
    description: organization.description ?? "",
    website: organization.website ?? "",
  }
}

/** The fields of `draft` that differ from `saved`. */
export function changedFields(saved: ProfileDraft, draft: ProfileDraft): ProfileField[] {
  return (Object.keys(draft) as ProfileField[]).filter(
    (field) => draft[field].trim() !== saved[field].trim(),
  )
}

/** The changed fields other than the URL, trimmed (the URL goes through `onChangeUrl`). */
export function changesOf(saved: ProfileDraft, draft: ProfileDraft): ProfileChanges {
  const changes: ProfileChanges = {}
  for (const field of changedFields(saved, draft))
    if (field !== "slug") changes[field] = draft[field].trim()
  return changes
}

/** Why a URL name can't be used, or null. */
export function slugProblem(slug: string): string | null {
  if (slug.length < 3) return "Use at least 3 characters"
  if (slug.length > 48) return "Use 48 characters or fewer"
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return "Use lowercase letters, numbers and hyphens"
  return null
}

/** Why a website can't be saved, or null (empty is fine: it's optional). */
export function websiteProblem(value: string): string | null {
  const text = value.trim()
  if (!text) return null
  if (/^https?:\/\/[^\s/.]+\.[^\s]+$/i.test(text)) return null
  return "Enter a full URL, like https://example.com"
}

/** Why a name can't be saved, or null. */
export function nameProblem(value: string): string | null {
  return value.trim() ? null : "Enter a name"
}

/** `value` plus `days` days. */
export function addDays(value: DateInput, days: number) {
  return new Date(new Date(value).getTime() + days * 24 * 60 * 60 * 1000)
}

/** "app.example.com/" + slug, as people read it (no scheme). */
export function addressOf(prefix: string, slug: string) {
  return `${prefix.replace(/^https?:\/\//, "")}${slug}`
}

/** An address as a link: https:// added when it has no scheme. */
export function hrefOf(address: string) {
  return /^https?:\/\//.test(address) ? address : `https://${address}`
}

/** "…/acs/example-hq": the last two parts of a URL. */
export function shortUrl(url: string) {
  const parts = url.replace(/\/+$/, "").split("/")
  return parts.length > 3 ? `…/${parts.slice(-2).join("/")}` : url
}

/** "example.com": a website without its scheme and trailing slash. */
export function siteLabel(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "")
}
