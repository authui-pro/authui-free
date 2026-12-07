import type { DateInput } from "./types"

// Copyright (c) 2026 AuthUI · shared file cd72a6d8 · MIT License · https://authui.pro/license

/**
 * How dates are written: `locale` (default "en-US") and `timeZone` (default the viewer's).
 * Blocks take both as props and pass them on.
 */
export interface DateFormat {
  locale?: string
  timeZone?: string
}

const toDate = (value: DateInput) => (value instanceof Date ? value : new Date(value))

/** The calendar day of a time in a zone, as "2026-11-29" (for comparing days). */
function dayKey(value: DateInput, timeZone?: string) {
  return toDate(value).toLocaleDateString("en-CA", { timeZone })
}

/** "Nov 29, 2026". */
export function formatDate(value: DateInput, { locale = "en-US", timeZone }: DateFormat = {}) {
  return toDate(value).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone,
  })
}

/** "Nov 29" (no year, for dates close to now). */
export function formatDay(value: DateInput, { locale = "en-US", timeZone }: DateFormat = {}) {
  return toDate(value).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone })
}

/** "10:42". */
export function formatTime(value: DateInput, { locale = "en-US", timeZone }: DateFormat = {}) {
  return toDate(value).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  })
}

/**
 * When something happened, as the lists say it: "Now" (under a minute), "Today, 10:42",
 * "Yesterday", else "Nov 26, 2026".
 */
export function formatWhen(value: DateInput, now: DateInput, format: DateFormat = {}) {
  const time = toDate(value).getTime()
  const current = toDate(now).getTime()
  if (Math.abs(current - time) < 60_000) return "Now"
  const day = dayKey(time, format.timeZone)
  if (day === dayKey(current, format.timeZone)) return `Today, ${formatTime(time, format)}`
  if (day === dayKey(current - 86_400_000, format.timeZone)) return "Yesterday"
  return formatDate(time, format)
}

/** Whole days from `now` until `value` (0 once it has passed). */
export function daysUntil(value: DateInput, now: DateInput) {
  return Math.max(0, Math.ceil((toDate(value).getTime() - toDate(now).getTime()) / 86_400_000))
}

/** "in 7 days", "tomorrow", "today"; "2 days ago", "yesterday" for the past. */
export function formatRelativeDays(value: DateInput, now: DateInput) {
  const days = Math.round((toDate(value).getTime() - toDate(now).getTime()) / 86_400_000)
  if (days === 0) return "today"
  if (days === 1) return "tomorrow"
  if (days === -1) return "yesterday"
  return days > 0 ? `in ${plural(days, "day")}` : `${plural(-days, "day")} ago`
}

/** "1 member", "12 members"; `many` for irregular words ("1 person", "3 people"). */
export function plural(count: number, one: string, many = `${one}s`) {
  return `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`
}

/** "14 of 15 seats used". */
export function formatSeats(used: number, total: number) {
  return `${String(used)} of ${String(total)} seats used`
}

/** "Jordan Doe" → "JD", "kai@example.com" → "K". */
export function initials(name: string) {
  const words = name
    .split("@")[0]!
    .split(/[\s._-]+/)
    .filter(Boolean)
  const letters = words.length > 1 ? [words[0]![0], words.at(-1)![0]] : [words[0]?.[0] ?? "?"]
  return letters.join("").toUpperCase()
}

/** "Mia Chen" → "Mia". */
export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name
}
