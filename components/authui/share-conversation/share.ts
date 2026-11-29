import { useState } from "react"

// Copyright (c) 2026 AuthUI · shared file bac4b501 · MIT License · https://authui.pro/license

/** Who can open a shared link: anyone who has it, or members of your organization only. */
export type ShareAccess = "anyone" | "organization"

/** When a new link stops working. */
export type ShareExpiry = "7d" | "30d" | "90d" | "never"

/** A link's settings, as the share dialog edits them. */
export interface ShareSettings {
  access: ShareAccess
  /** Names, emails and file contents become placeholders in the snapshot. */
  redact: boolean
  expiry: ShareExpiry
}

/** A shared chat link (a snapshot of the chat up to when it was shared). */
export interface SharedLink {
  id: string
  /** The chat's title. */
  title: string
  url: string
  access: ShareAccess
  /** Whether personal data is hidden in the snapshot. */
  redact?: boolean
  /** ISO date ("2026-11-28") or Date. */
  sharedAt: string | Date
  /** ISO date or Date; null = never. */
  expiresAt?: string | Date | null
  status: "active" | "expired" | "revoked"
  /** What viewers see (for View). */
  snapshot?: { question: string; answer: string; takenAt?: string }
}

/** A snapshot message in the share preview. `redacted` is the text with `[placeholders]`. */
export interface ShareMessage {
  from: "user" | "assistant"
  text: string
  redacted?: string
}

/** What the share dialog previews: the messages viewers see. */
export interface SharePreview {
  /** How many messages the snapshot has. */
  count: number
  /** "Nov 28, 2026, 10:42". */
  takenAt: string
  messages: readonly ShareMessage[]
}

export const EXPIRY_OPTIONS: readonly { id: ShareExpiry; label: string; days?: number }[] = [
  { id: "7d", label: "In 7 days", days: 7 },
  { id: "30d", label: "In 30 days", days: 30 },
  { id: "90d", label: "In 90 days", days: 90 },
  { id: "never", label: "Never" },
]

const toDate = (value: string | Date) => (typeof value === "string" ? new Date(value) : value)

/** The date `days` after `from`. */
export function addDays(from: string | Date, days: number) {
  const date = new Date(toDate(from))
  date.setUTCDate(date.getUTCDate() + days)
  return date
}

/** "Dec 28, 2026". */
export const formatDate = (value: string | Date) =>
  toDate(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })

/** "Dec 28", or "Feb 26, 2027" when the year differs from `base`'s. */
export function formatDay(value: string | Date, base: string | Date) {
  const date = toDate(value)
  const sameYear = date.getUTCFullYear() === toDate(base).getUTCFullYear()
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
    timeZone: "UTC",
  })
}

/** When a link made on `sharedAt` with `expiry` stops working; null = never. */
export function expiryDate(expiry: ShareExpiry, sharedAt: string | Date) {
  const days = EXPIRY_OPTIONS.find((option) => option.id === expiry)?.days
  return days === undefined ? null : addDays(sharedAt, days)
}

/** "c_8fK2mQ" from "https://example.com/share/c_8fK2mQ". */
export const linkCode = (url: string) => url.split("/").filter(Boolean).pop() ?? url

/** "/share/c_8fK2mQ" from the URL. */
export const linkPath = (url: string) => url.replace(/^[a-z]+:\/\/[^/]+/i, "")

/** "Anyone with link" / "Example Inc." (or "Members only"). */
export const accessLabel = (access: ShareAccess, orgName?: string) =>
  access === "anyone" ? "Anyone with link" : (orgName ?? "Members only")

/** A value that is controlled when its prop is given, else kept here. */
export function useControllable<T>(
  value: T | undefined,
  initial: T,
  onChange?: (value: T) => void,
) {
  const [own, setOwn] = useState(initial)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}
