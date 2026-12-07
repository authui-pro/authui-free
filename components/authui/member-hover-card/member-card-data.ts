import { formatDate, formatTime, formatWhen, type DateFormat } from "../teams-kit/format"
import type { DateInput, Member } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file 3374720b · MIT License · https://authui.pro/license

/** A person as the hover card shows them: a `Member` plus what the card's lines need. */
export interface HoverMember extends Member {
  /** Their IANA time zone ("Asia/Bangkok"): the local time line. */
  timeZone?: string | null
  /** The team they lead: "Team lead" next to it, "Leads Marketing · 3 people". */
  teamLead?: { team: string; memberCount?: number } | null
  /** Projects you both work on. */
  sharedProjects?: readonly string[]
  /** Guests: their company or email domain ("contractor.io"). */
  company?: string | null
  /** Guests: the only projects they can see. */
  projects?: readonly string[]
  /** Suspended by your directory: "Deactivated in Okta · Nov 2, 2026". */
  deactivated?: { by: string; at: DateInput } | null
}

const toDate = (value: DateInput) => (value instanceof Date ? value : new Date(value))

/** Minutes a zone is ahead of UTC at `at` (the viewer's zone when `timeZone` is undefined). */
function zoneOffset(at: Date, timeZone?: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(at)
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  const wall = Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"))
  return Math.round((wall - Math.floor(at.getTime() / 60_000) * 60_000) / 60_000)
}

/** "17:45" and "7 h ahead of you" / "6 h behind you" / "same as you". */
export function localTime(timeZone: string, now: DateInput, format: DateFormat = {}) {
  const at = toDate(now)
  const diff = (zoneOffset(at, timeZone) - zoneOffset(at, format.timeZone)) / 60
  const hours = `${String(Math.abs(Math.round(diff * 10) / 10))} h`
  return {
    time: formatTime(at, { locale: format.locale, timeZone }),
    diff: diff === 0 ? "same as you" : diff > 0 ? `${hours} ahead of you` : `${hours} behind you`,
  }
}

/**
 * Presence from the last activity: "Active 3 min ago" (+ "Today, 10:42"), "Active today,
 * 08:30" (online: the same day), else "Last active yesterday" / "Last active Nov 28, 2026".
 */
export function presenceOf(lastActiveAt: DateInput, now: DateInput, format: DateFormat = {}) {
  const minutes = Math.floor((toDate(now).getTime() - toDate(lastActiveAt).getTime()) / 60_000)
  const when = formatWhen(lastActiveAt, now, format)
  if (minutes < 1) return { online: true, text: "Active now" }
  if (when.startsWith("Today")) {
    if (minutes < 60)
      return { online: true, text: `Active ${String(minutes)} min ago`, detail: when }
    return { online: true, text: `Active ${when.toLowerCase()}` }
  }
  if (when === "Yesterday") return { online: false, text: "Last active yesterday" }
  return { online: false, text: `Last active ${formatDate(lastActiveAt, format)}` }
}
