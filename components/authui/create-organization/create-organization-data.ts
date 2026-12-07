import type { Role } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file 97fd6abe · MIT License · https://authui.pro/license

/** What your `checkSlug` answers for a URL name. */
export type SlugCheck =
  | { status: "available" }
  | { status: "taken"; suggestions?: readonly string[] }
  | { status: "reserved" }

/**
 * The URL field's state: `idle` (empty, or nothing checks it), `invalid` (not a URL name),
 * `checking`, or what the check answered.
 */
export type SlugState =
  { status: "idle" } | { status: "invalid" } | { status: "checking" } | SlugCheck

/** What a new organization is made of. */
export interface CreateOrganizationInput {
  name: string
  /** The URL name: app.example.com/<slug>. */
  slug: string
  /** The picked logo file; upload it with the organization. */
  logo?: File | null
  /** One of `TEAM_SIZES` (or yours). */
  teamSize?: string
  /** People with the creator's email domain may request to join. */
  domainJoin?: boolean
}

/** Invitations to send: one role for every address. */
export interface InviteInput {
  emails: readonly string[]
  role: Role
}

/** "How many people will use it?" */
export const TEAM_SIZES: readonly string[] = [
  "1–10 people",
  "11–50 people",
  "51–200 people",
  "200+ people",
]

/** A URL name: lowercase letters, numbers and single hyphens, 2–48 characters. */
export const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){1,47}$/

/** "Example Inc." → "example-inc". */
export function slugify(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/, "")
}

/** Logos: PNG, JPG or SVG up to 2 MB. */
export const LOGO_TYPES: readonly string[] = ["image/png", "image/jpeg", "image/svg+xml"]
export const LOGO_MAX_BYTES = 2 * 1024 * 1024

/** Why a file can't be the logo ("brand.tiff: use PNG, JPG or SVG up to 2 MB."), or null. */
export function logoProblem(file: File) {
  return LOGO_TYPES.includes(file.type) && file.size <= LOGO_MAX_BYTES
    ? null
    : `${file.name}: use PNG, JPG or SVG up to 2 MB.`
}

/** 4096 → "4 KB", 1_300_000 → "1.2 MB". */
export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${String(bytes)} B`
  if (bytes < 1024 * 1024) return `${String(Math.max(1, Math.round(bytes / 1024)))} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** A plausible email address (your backend has the last word). */
export const isEmail = (value: string) => /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(value)

/** "sam@example.com" → "Sam". */
export function nameFromEmail(email: string) {
  const local = email.split("@")[0] ?? email
  return local.charAt(0).toUpperCase() + local.slice(1)
}

/** "Sam, Mia and Alex". */
export function listNames(names: readonly string[]) {
  if (names.length <= 1) return names.join("")
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`
}

/** "sam@, mia@ and alex@example.com" when they share a domain, else the addresses listed. */
export function listEmails(emails: readonly string[]) {
  const domains = new Set(emails.map((email) => email.split("@")[1]))
  if (emails.length < 2 || domains.size > 1) return listNames(emails)
  const locals = emails.map((email) => `${email.split("@")[0] ?? ""}@`)
  return `${listNames(locals)}${[...domains][0] ?? ""}`
}
