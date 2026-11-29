/** How dates are written: day first, month first or ISO 8601. */
// Copyright (c) 2026 AuthUI · language-region 1.0.0 · MIT License · https://authui.pro/license

export type DateFormat = "dmy" | "mdy" | "iso"
/** 12-hour (2:30 PM) or 24-hour (14:30) clock. */
export type HourCycle = 12 | 24
/** The first column of a calendar week. */
export type WeekStart = "monday" | "sunday" | "saturday"

export const DATE_FORMATS: readonly { value: DateFormat; pattern: string; tag: string }[] = [
  { value: "dmy", pattern: "DD/MM/YYYY", tag: "Day first" },
  { value: "mdy", pattern: "MM/DD/YYYY", tag: "Month first" },
  { value: "iso", pattern: "YYYY-MM-DD", tag: "ISO 8601" },
]

export const WEEK_STARTS: readonly { value: WeekStart; label: string; short: string }[] = [
  { value: "monday", label: "Monday", short: "Mon" },
  { value: "sunday", label: "Sunday", short: "Sun" },
  { value: "saturday", label: "Saturday", short: "Sat" },
]

/** The parts of a moment in a time zone (numbers as the calendar there shows them). */
function partsOf(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(date)
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ""
  return { year: get("year"), month: get("month"), day: get("day"), weekday: get("weekday") }
}

/** A date in a format: 27/11/2026, 11/27/2026 or 2026-11-27. */
export function formatDate(date: Date, format: DateFormat, timeZone: string): string {
  const { year, month, day } = partsOf(date, timeZone)
  if (format === "iso") return `${year}-${month}-${day}`
  return format === "dmy" ? `${day}/${month}/${year}` : `${month}/${day}/${year}`
}

/** A time on a clock: 14:30 or 2:30 PM. */
export function formatTime(date: Date, hourCycle: HourCycle, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: hourCycle === 24 ? "2-digit" : "numeric",
    minute: "2-digit",
    hourCycle: hourCycle === 24 ? "h23" : "h12",
  }).format(date)
}

/** A long date in a language: "Friday, 27 November 2026" (falls back to English). */
export function formatLongDate(date: Date, locale: string | null, timeZone: string): string {
  const options = {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  } as const
  try {
    return new Intl.DateTimeFormat(locale ?? "en-GB", options).format(date)
  } catch {
    return new Intl.DateTimeFormat("en-GB", options).format(date)
  }
}

/** The zone's short name at that moment ("CET", "GMT-5"). */
export function zoneAbbreviation(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "short" }).formatToParts(
    date,
  )
  return parts.find((part) => part.type === "timeZoneName")?.value ?? timeZone
}

/** Minutes the zone is ahead of UTC at that moment. */
export function offsetMinutes(date: Date, timeZone: string): number {
  const name =
    new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
      .formatToParts(date)
      .find((part) => part.type === "timeZoneName")?.value ?? "GMT"
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(name)
  if (!match) return 0
  const minutes = Number(match[2]) * 60 + Number(match[3])
  return match[1] === "-" ? -minutes : minutes
}

const labels = new Map<string, string>()

/** A zone as a list shows it today: "(UTC+01:00) Europe/Berlin" (kept once made). */
export function zoneLabel(timeZone: string): string {
  const known = labels.get(timeZone)
  if (known) return known
  const offset = offsetMinutes(new Date(), timeZone)
  const sign = offset < 0 ? "-" : "+"
  const abs = Math.abs(offset)
  const hh = String(Math.floor(abs / 60)).padStart(2, "0")
  const mm = String(abs % 60).padStart(2, "0")
  const label = `(UTC${sign}${hh}:${mm}) ${timeZone}`
  labels.set(timeZone, label)
  return label
}

/** This browser's time zone (UTC when it can't tell). */
export function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
  } catch {
    return "UTC"
  }
}

/** Every IANA zone the browser knows (a short list where `supportedValuesOf` is missing). */
export function allTimeZones(): string[] {
  const intl = Intl as { supportedValuesOf?: (key: string) => string[] }
  return (
    intl.supportedValuesOf?.("timeZone") ?? [
      "UTC",
      "Europe/London",
      "Europe/Berlin",
      "America/New_York",
      "America/Los_Angeles",
      "Asia/Tokyo",
    ]
  )
}

/** "Times shift back 6 hours" / "forward 2 hours" / "Same time": moving from one zone to another. */
export function shiftText(from: string, to: string, date: Date): string {
  const minutes = offsetMinutes(date, to) - offsetMinutes(date, from)
  if (minutes === 0) return "Same time, another place"
  const hours = Math.abs(minutes) / 60
  const amount = Number.isInteger(hours)
    ? `${String(hours)} hour${hours === 1 ? "" : "s"}`
    : `${String(Math.abs(minutes))} minutes`
  return `Times shift ${minutes < 0 ? "back" : "forward"} ${amount}`
}

/**
 * The month around `date` as weeks of day numbers starting on `weekStart` (`muted` for the days
 * of the months before and after).
 */
export function monthGrid(date: Date, weekStart: WeekStart, timeZone: string) {
  const { year, month, day } = partsOf(date, timeZone)
  const y = Number(year)
  const m = Number(month) - 1
  const first = new Date(Date.UTC(y, m, 1))
  const startIndex = { sunday: 0, monday: 1, saturday: 6 }[weekStart]
  const lead = (first.getUTCDay() - startIndex + 7) % 7
  const days: { day: number; muted: boolean; today: boolean; key: string }[] = []
  const start = Date.UTC(y, m, 1 - lead)
  for (let i = 0; i < 42; i++) {
    const d = new Date(start + i * 86_400_000)
    const inMonth = d.getUTCMonth() === m
    days.push({
      day: d.getUTCDate(),
      muted: !inMonth,
      today: inMonth && d.getUTCDate() === Number(day),
      key: d.toISOString().slice(0, 10),
    })
  }
  const weeks = [0, 1, 2, 3, 4, 5].map((w) => days.slice(w * 7, w * 7 + 7))
  const names = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
  return {
    title: new Intl.DateTimeFormat("en-GB", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(first),
    weekdays: names.slice(startIndex).concat(names.slice(0, startIndex)),
    // Drop a trailing week that is all next month.
    weeks: weeks.filter((week, index) => index < 5 || week.some((d) => !d.muted)),
  }
}
