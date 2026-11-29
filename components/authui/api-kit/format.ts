// Copyright (c) 2026 AuthUI · shared file 5f3e50f5 · MIT License · https://authui.pro/license

export interface TimeFormat {
  /** Default "en-US". */
  locale?: string
  /** Default "UTC": logs and deliveries read the same on every machine. */
  timeZone?: string
}

/** "Nov 27, 2026". Times are Unix seconds. */
export function formatDate(
  seconds: number,
  { locale = "en-US", timeZone = "UTC" }: TimeFormat = {},
): string {
  return new Date(seconds * 1000).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone,
  })
}

/** "Nov 27" (no year), for dates close to today and chart axes. */
export function formatDay(
  seconds: number,
  { locale = "en-US", timeZone = "UTC" }: TimeFormat = {},
): string {
  return new Date(seconds * 1000).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    timeZone,
  })
}

/** "14:02:11" (24-hour); `seconds: false` gives "14:02". */
export function formatTime(
  at: number,
  { locale = "en-US", timeZone = "UTC", seconds = true }: TimeFormat & { seconds?: boolean } = {},
): string {
  return new Date(at * 1000).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    ...(seconds && { second: "2-digit" }),
    hourCycle: "h23",
    timeZone,
  })
}

/**
 * "Nov 27, 14:02:11"; `year` → "Nov 27, 2026, 14:02:11"; `zone` adds the zone name
 * ("… 14:02 UTC"); `seconds: false` drops the seconds.
 */
export function formatDateTime(
  at: number,
  {
    locale = "en-US",
    timeZone = "UTC",
    year = false,
    seconds = true,
    zone = false,
  }: TimeFormat & { year?: boolean; seconds?: boolean; zone?: boolean } = {},
): string {
  const date = year ? formatDate(at, { locale, timeZone }) : formatDay(at, { locale, timeZone })
  const time = formatTime(at, { locale, timeZone, seconds })
  const name = zone
    ? new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "short" })
        .formatToParts(new Date(at * 1000))
        .find((part) => part.type === "timeZoneName")?.value
    : undefined
  return `${date}, ${time}${name ? ` ${name}` : ""}`
}

/** A span of time, rounded down: "52 s", "5 min", "2 h", "1 day", "3 days". */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  if (s < 60) return `${String(s)} s`
  if (s < 3600) return `${String(Math.floor(s / 60))} min`
  if (s < 86400) return `${String(Math.floor(s / 3600))} h`
  const days = Math.floor(s / 86400)
  return `${String(days)} ${days === 1 ? "day" : "days"}`
}

/**
 * "just now", "2 min ago", "3 h ago", "yesterday", "4 days ago" (under a week), then the date;
 * in the future: "in 15 s", "in 2 h", "tomorrow", "in 3 days", then the date.
 */
export function formatRelative(
  seconds: number,
  { now = Date.now() / 1000, ...format }: TimeFormat & { now?: number } = {},
): string {
  const delta = seconds - now
  const span = Math.abs(delta)
  if (span < 60 && delta <= 0) return "just now"
  if (span >= 7 * 86400) return formatDate(seconds, format)
  if (span >= 86400 && span < 2 * 86400) return delta < 0 ? "yesterday" : "tomorrow"
  const words = formatDuration(span)
  return delta < 0 ? `${words} ago` : `in ${words}`
}

/** "82,400". */
export function formatCount(value: number, locale = "en-US"): string {
  return new Intl.NumberFormat(locale).format(value)
}

/** "940", "82.4K", "1.2M": chart axes and tight tiles. */
export function formatCompact(value: number, locale = "en-US"): string {
  return new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(
    value,
  )
}

/** "182 ms", "1,204 ms". */
export function formatMs(ms: number, locale = "en-US"): string {
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(ms)} ms`
}

/** A share (0–1) as a percent: "81%", "99.2%", "1.8%" (one decimal at most, none when whole). */
export function formatPercent(share: number, locale = "en-US", digits = 1): string {
  return new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: digits,
  }).format(share)
}

/** "512 B", "1.2 KB", "48 MB" (powers of 1000). */
export function formatBytes(bytes: number, locale = "en-US"): string {
  const units = ["B", "KB", "MB", "GB", "TB"]
  let value = Math.max(0, bytes)
  let unit = 0
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000
    unit += 1
  }
  const number = new Intl.NumberFormat(locale, {
    maximumFractionDigits: value < 10 && unit > 0 ? 1 : 0,
  }).format(value)
  return `${number} ${units[unit] ?? "B"}`
}

/** A stored key as people see it everywhere after the reveal: "sk_live_…a91f". */
export function keyLabel(prefix: string, last4: string): string {
  return `${prefix}…${last4}`
}

/**
 * A secret cut into groups for reading aloud or comparing: the prefix ("sk_test_") stays whole,
 * the rest goes in groups of `size`.
 */
export function groupSecret(value: string, prefix = "", size = 8): string[] {
  const body = prefix && value.startsWith(prefix) ? value.slice(prefix.length) : value
  const groups: string[] = []
  for (let i = 0; i < body.length; i += size) groups.push(body.slice(i, i + size))
  return prefix && value.startsWith(prefix) ? [prefix, ...groups] : groups
}
