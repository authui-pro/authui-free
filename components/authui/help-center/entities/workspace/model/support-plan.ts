import { CURRENT_USER, NOW_ISO } from "../../../shared/api/people"
import { SUPPORT_PLAN, type SupportPlan } from "../../../shared/api/workspaces"

// Copyright (c) 2026 AuthUI · shared file 17e01e99 · MIT License · https://authui.pro/license

function hourIn(utcHour: number, timeZone: string, short: boolean): string {
  const now = new Date(NOW_ISO)
  const at = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), utcHour % 24),
  )
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: short ? undefined : "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(at)
}

/**
 * A plan's support hours in a time zone, on today's date (so summer time counts), as
 * "Mon–Fri 09:00–21:00" or, `short`, "Mon–Fri 09–21". Add `zoneName(timeZone)` where it is shown.
 */
export function supportHours(
  plan: SupportPlan = SUPPORT_PLAN,
  timeZone: string = CURRENT_USER.timeZone,
  { short = false }: { short?: boolean } = {},
): string {
  const { fromUtc, toUtc, days } = plan.hours
  return `${days} ${hourIn(fromUtc, timeZone, short)}–${hourIn(toUtc, timeZone, short)}`
}

/** "replies within 1 hour". */
export function planPromise(plan: SupportPlan = SUPPORT_PLAN): string {
  return `replies within ${plan.reply}`
}
