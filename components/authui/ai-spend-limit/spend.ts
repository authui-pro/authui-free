/** What happens when auto top-up reaches the limit: Assistant pauses, or top-ups go on with an email. */
// Copyright (c) 2026 AuthUI · shared file d34f1e65 · MIT License · https://authui.pro/license

export type AtLimit = "pause" | "alert"

/** The workspace's AI spend limit: a monthly cap on auto top-ups (packs bought by hand aren't capped). */
export interface SpendLimitSettings {
  /** Cents per month; 0 stops auto top-ups. */
  limit: number
  /** Thresholds that send an email, in percent of `limit` (50, 80, 100). */
  alerts: number[]
  /** Who gets the alert emails (an id of the recipient options). */
  recipients: string
  atLimit: AtLimit
}

/** One choice of who gets the alert emails. */
export interface AlertRecipients {
  id: string
  /** "Owners and admins". */
  label: string
}

/** An auto top-up this month. */
export interface TopUp {
  at: Date
  credits: number
  /** Cents. */
  amount: number
}

/** The thresholds offered, in percent of the limit. */
export const ALERT_THRESHOLDS: readonly number[] = [50, 80, 100]

/** Who can get the alert emails, by default. */
export const ALERT_RECIPIENTS: readonly AlertRecipients[] = [
  { id: "admins", label: "Owners and admins" },
  { id: "owners", label: "Owners only" },
  { id: "me", label: "Only me" },
]

/** "$40.00". */
export const formatMoney = (cents: number, currency = "USD", locale = "en-US") =>
  (cents / 100).toLocaleString(locale, { style: "currency", currency })

/** "$25" for whole amounts, "$12.50" otherwise (meter labels, choices). */
export const shortMoney = (cents: number, currency = "USD", locale = "en-US") =>
  (cents / 100).toLocaleString(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  })

/** "1,000". */
export const formatCount = (count: number, locale = "en-US") => count.toLocaleString(locale)

/** "Dec 1". */
export const formatDay = (date: Date, locale = "en-US") =>
  date.toLocaleDateString(locale, { month: "short", day: "numeric" })

/** "Nov 29, 07:30". */
export const formatMoment = (date: Date, locale = "en-US") =>
  date.toLocaleString(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })

/** "November". */
export const monthOf = (date: Date, locale = "en-US") =>
  date.toLocaleDateString(locale, { month: "long" })

/** Whole percent of the limit spent (100 when the limit is 0 and something was spent). */
export const percentOf = (spent: number, limit: number) =>
  limit > 0 ? Math.round((spent / limit) * 100) : spent > 0 ? 100 : 0

/** Usage tone: neutral below 80%, warn from 80%, bad at 100%. */
export const toneOf = (percent: number) =>
  percent >= 100 ? "bad" : percent >= 80 ? "warn" : "neutral"

/** How many more auto top-ups fit under the limit. */
export const topUpsLeft = (spent: number, limit: number, price: number) =>
  price > 0 ? Math.max(0, Math.floor((limit - spent) / price)) : 0

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]

/** "one more top-up fits", "three more top-ups fit", "no more top-ups fit". */
export function topUpsFit(count: number) {
  const word = WORDS[count] ?? String(count)
  return count === 1 ? `${word} more top-up fits` : `${word} more top-ups fit`
}

/** "Owners and admins get an email at 50, 80 and 100%." */
export function thresholdList(alerts: readonly number[]) {
  const sorted = [...alerts].sort((a, b) => a - b).map(String)
  return sorted.length < 2
    ? `${sorted.join("")}%`
    : `${sorted.slice(0, -1).join(", ")} and ${sorted.at(-1) ?? ""}%`
}

/** "12.50" → 1250 cents; null when it isn't an amount of 0 or more. */
export function parseCents(text: string): number | null {
  const value = Number(text.replace(/[$,\s]/g, ""))
  return text.trim() !== "" && Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : null
}
