import { CURRENT_USER } from "../api/people"

// Copyright (c) 2026 AuthUI · shared file a1c6dbbf · MIT License · https://authui.pro/license

/** A time zone's name for a label: "Europe/Berlin" → "Berlin time". */
export function zoneName(timeZone: string = CURRENT_USER.timeZone): string {
  const city = timeZone.split("/").pop() ?? timeZone
  return `${city.replace(/_/g, " ")} time`
}

/** "14:45": a moment's time of day in the user's time zone. */
export function clockTime(date: Date): string {
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: CURRENT_USER.timeZone,
  })
}

/** "Nov 26, 2026, 14:20 Berlin time": a moment in full, in the user's time zone (a tooltip). */
export function fullTime(date: Date): string {
  const day = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: CURRENT_USER.timeZone,
  })
  return `${day}, ${clockTime(date)} ${zoneName()}`
}
