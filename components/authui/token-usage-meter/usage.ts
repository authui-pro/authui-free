// Copyright (c) 2026 AuthUI · shared file ac48cbec · MIT License · https://authui.pro/license

export type UsageTone = "ok" | "warn" | "bad"

/** Anything `new Date()` takes: an ISO string, milliseconds or a `Date`. */
export type DateInput = string | number | Date

/** A workspace's AI credits this period, as your backend reports them. */
export interface CreditUsage {
  /** The plan's name: "Pro". */
  plan: string
  /** The period's name: "November". */
  period: string
  /** Plan credits used this period. */
  used: number
  /** Plan credits per period. */
  limit: number
  /** Bonus credits left on top of the plan (referrals, promotions). */
  bonus?: number
  /** Bought credits left (packs, auto top-ups). */
  purchased?: number
  /** When the plan credits reset. */
  resetsAt: DateInput
  /** Tokens this period. */
  tokens?: { input: number; output: number }
  /** Requests sent today. */
  requestsToday?: number
}

/** One model's share of the period. */
export interface ModelUsage {
  id: string
  name: string
  requests: number
  credits: number
}

/** One member's share of the period. */
export interface MemberUsage {
  id: string
  name: string
  /** "Owner", "Admin", "Member"… */
  role?: string
  credits: number
}

/** What the usage sheet lists: by model, by member, tokens. */
export interface UsageDetails {
  /** The dates the numbers cover: "Nov 1 – Nov 28, 2026". */
  range: string
  models: readonly ModelUsage[]
  members: readonly MemberUsage[]
  tokens?: { input: number; output: number }
}

/** The plan an Upgrade button offers: what the dialogs say. */
export interface UpgradeOffer {
  /** "Team". */
  plan: string
  /** Under the dialog's title: what the plan adds. */
  description: string
  /** A ticked line each. */
  points: readonly string[]
  /** Under "You're on Team": what the workspace has now. */
  upgraded: string
}

/** How dates and numbers are written; `now` is for "in 3 days". */
export interface UsageFormat {
  locale?: string
  /** The time zone dates are shown in; default the viewer's. */
  timeZone?: string
  now?: DateInput
}

/** Below 80% fine, from 80% a warning, at the limit bad. */
export function toneOf(used: number, limit: number): UsageTone {
  if (limit <= 0 || used >= limit) return "bad"
  return used / limit >= 0.8 ? "warn" : "ok"
}

/** Whole percent used, 0–999. */
export function percentOf(used: number, limit: number): number {
  if (limit <= 0) return 100
  return Math.min(999, Math.round((used / limit) * 100))
}

/** Credits left to spend: the plan's rest plus bonus and bought credits. */
export function availableOf(usage: CreditUsage): number {
  return Math.max(0, usage.limit - usage.used) + (usage.bonus ?? 0) + (usage.purchased ?? 0)
}

/** "1,640". */
export function formatCount(value: number, locale = "en-US"): string {
  return new Intl.NumberFormat(locale).format(value)
}

/** Tokens as millions: "3.2M", "0.25M"; small counts as they are. */
export function formatTokens(value: number, locale = "en-US"): string {
  if (value < 10_000) return formatCount(value, locale)
  const millions = new Intl.NumberFormat(locale, { maximumSignificantDigits: 2 }).format(
    value / 1_000_000,
  )
  return `${millions}M`
}

/** "$10.00" from cents. */
export function formatMoney(cents: number, locale = "en-US", currency = "USD"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100)
}

/** "Dec 1, 2026". */
export function formatDate(date: DateInput, { locale = "en-US", timeZone }: UsageFormat = {}) {
  return new Date(date).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone,
  })
}

/** "in 3 days", "in 7 hours" (whole days from a day on, else hours). */
export function formatIn(date: DateInput, { locale = "en-US", now }: UsageFormat = {}): string {
  const ms = new Date(date).getTime() - new Date(now ?? Date.now()).getTime()
  const hours = ms / 3_600_000
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "always" })
  if (hours < 24) return relative.format(Math.max(1, Math.floor(hours)), "hour")
  return relative.format(Math.ceil(hours / 24), "day")
}

/** "Resets Dec 1, 2026 · in 3 days". */
export function formatReset(date: DateInput, format: UsageFormat = {}): string {
  return `Resets ${formatDate(date, format)} · ${formatIn(date, format)}`
}

/** Fills of the meter and the dots per tone (status colours, light and dark). */
export const TONE_FILL: Record<UsageTone, string> = {
  ok: "bg-primary",
  warn: "bg-amber-600 dark:bg-amber-500",
  bad: "bg-red-600 dark:bg-red-500",
}

/** The percent badge per tone. */
export const TONE_BADGE: Record<UsageTone, string> = {
  ok: "bg-muted text-foreground",
  warn: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  bad: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
}

/** The ring around the credits button per tone. */
export const TONE_STROKE: Record<UsageTone, string> = {
  ok: "stroke-foreground",
  warn: "stroke-amber-600 dark:stroke-amber-500",
  bad: "stroke-red-600 dark:stroke-red-500",
}

/** Series colours of the models, in order (light and dark). */
export const MODEL_FILLS = [
  "bg-fuchsia-600 dark:bg-fuchsia-400",
  "bg-teal-600 dark:bg-teal-400",
  "bg-slate-500 dark:bg-slate-400",
  "bg-orange-600 dark:bg-orange-400",
  "bg-sky-600 dark:bg-sky-400",
] as const

/** The colour of the model at `index`. */
export function modelFill(index: number): string {
  return MODEL_FILLS[index % MODEL_FILLS.length] ?? MODEL_FILLS[0]
}

/** "JD" for "Jordan Doe". */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}
