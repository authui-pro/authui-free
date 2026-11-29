/**
 * Money is in minor units (cents) as integers; times are Unix seconds. `currency` and `locale` are
 * the block's props (default "USD" and "en-US"), so one block can show euros in German.
 */
// Copyright (c) 2026 AuthUI · shared file 848a61a7 · MIT License · https://authui.pro/license

export interface MoneyFormat {
  currency?: string
  locale?: string
}

/** "$1,234.50", "−$30.00" (a real minus sign); `whole` drops the cents of a round price: "$20". */
export function formatMoney(
  cents: number,
  { currency = "USD", locale = "en-US", whole = false }: MoneyFormat & { whole?: boolean } = {},
): string {
  const round = whole && cents % 100 === 0
  const text = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: round ? 0 : 2,
    maximumFractionDigits: round ? 0 : 2,
  }).format(Math.abs(cents) / 100)
  return cents < 0 ? `−${text}` : text
}

/** A price heading: "$20 / month", "$15 / seat / month", "$192 / year". */
export function formatPrice(
  cents: number,
  interval: "month" | "year",
  { perSeat = false, ...format }: MoneyFormat & { perSeat?: boolean } = {},
): string {
  return `${formatMoney(cents, { ...format, whole: true })}${perSeat ? " / seat" : ""} / ${interval}`
}

/** "82,400". */
export function formatCount(value: number, locale = "en-US"): string {
  return new Intl.NumberFormat(locale).format(value)
}

/** "82%" (whole percent, never above 999). */
export function formatPercent(part: number, whole: number): string {
  if (whole <= 0) return "0%"
  return `${String(Math.min(999, Math.round((part / whole) * 100)))}%`
}

/** "Dec 27, 2026". */
export function formatDate(seconds: number, locale = "en-US"): string {
  return new Date(seconds * 1000).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

/** "Dec 27" (no year), for dates close to today. */
export function formatDay(seconds: number, locale = "en-US"): string {
  return new Date(seconds * 1000).toLocaleDateString(locale, { month: "short", day: "numeric" })
}

/** Whole days from `now` to `seconds` (0 when it has passed). */
export function daysUntil(seconds: number, now = Date.now() / 1000): number {
  return Math.max(0, Math.ceil((seconds - now) / 86400))
}

/** "1 day", "14 days". */
export function formatDays(days: number): string {
  return `${String(days)} ${days === 1 ? "day" : "days"}`
}
