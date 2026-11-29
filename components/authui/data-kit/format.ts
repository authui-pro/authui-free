/** Times are Unix seconds; sizes are bytes. Words follow the browser's locale. */

/** "12 KB", "48 MB", "1.8 GB". */
// Copyright (c) 2026 AuthUI · shared file d70b7c57 · MIT License · https://authui.pro/license

export function formatBytes(bytes: number): string {
  const units = ["B", "KB", "MB", "GB", "TB"]
  let value = bytes
  let unit = 0
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000
    unit += 1
  }
  const digits = value < 10 && unit > 0 ? 1 : 0
  return `${value.toFixed(digits).replace(/\.0$/, "")} ${units[unit] ?? "B"}`
}

/** "Mar 4", or "Mar 4, 2025" in another year. */
export function formatDay(seconds: number): string {
  const date = new Date(seconds * 1000)
  const sameYear = date.getFullYear() === new Date().getFullYear()
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    ...(!sameYear && { year: "numeric" }),
  })
}

/** "Mar 4 at 10:42". */
export function formatDayTime(seconds: number): string {
  const date = new Date(seconds * 1000)
  const time = date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
  return `${formatDay(seconds)} at ${time}`
}

/** "just now", "2 min ago", "3 h ago", "Mar 4". */
export function formatAgo(seconds: number, now = Date.now() / 1000): string {
  const passed = Math.max(0, now - seconds)
  if (passed < 60) return "just now"
  if (passed < 3600) return `${String(Math.floor(passed / 60))} min ago`
  if (passed < 86400) return `${String(Math.floor(passed / 3600))} h ago`
  return formatDay(seconds)
}

/** A duration: "30 min", "7 days", "1 year". */
export function formatDuration(seconds: number): string {
  const plural = (n: number, word: string) => `${String(n)} ${word}${n === 1 ? "" : "s"}`
  if (seconds < 3600) return `${String(Math.max(1, Math.round(seconds / 60)))} min`
  if (seconds < 86400) return plural(Math.round(seconds / 3600), "hour")
  if (seconds < 86400 * 365) return plural(Math.round(seconds / 86400), "day")
  return plural(Math.round(seconds / (86400 * 365)), "year")
}
