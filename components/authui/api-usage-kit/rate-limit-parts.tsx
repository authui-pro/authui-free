import { formatCount, formatTime } from "../api-kit/format"
import type { HeaderEntry } from "../api-kit/header-table"
import { ApiBadge } from "../api-kit/status-badge"
import type { RateLimitWindow } from "../api-kit/types"

// Copyright (c) 2026 AuthUI · shared file 6bc0e547 · MIT License · https://authui.pro/license

export type LimitWindow = RateLimitWindow["window"]

/** A key and its limits right now (one entry per window: per minute, per day…); fits `KeyPicker`. */
export interface LimitKey {
  id: string
  /** "Production server". */
  name: string
  /** "sk_live_". */
  prefix: string
  last4: string
  windows: readonly RateLimitWindow[]
}

/** What "Request a higher limit" sends to your backend. */
export interface LimitRequest {
  keyId: string
  /** Only the windows the person raised. */
  limits: Partial<Record<LimitWindow, number>>
  reason: string
}

/** "Per minute", "Per day". */
export const WINDOW_LABEL: Record<LimitWindow, string> = {
  second: "Per second",
  minute: "Per minute",
  hour: "Per hour",
  day: "Per day",
  month: "Per month",
}

/** "100 / min", "3,000 / day". */
export const WINDOW_UNIT: Record<LimitWindow, string> = {
  second: "s",
  minute: "min",
  hour: "h",
  day: "day",
  month: "month",
}

/** "this minute", "today". */
export const WINDOW_NOW: Record<LimitWindow, string> = {
  second: "this second",
  minute: "this minute",
  hour: "this hour",
  day: "today",
  month: "this month",
}

/** "requests per minute", "requests per day". */
const WINDOW_PER: Record<LimitWindow, string> = {
  second: "per second",
  minute: "per minute",
  hour: "per hour",
  day: "per day",
  month: "per month",
}

/** The used share of a window (0–1). */
export function windowShare(window: RateLimitWindow): number {
  return window.limit > 0 ? window.used / window.limit : 0
}

/** The window closest to running out: the one the response headers describe. */
export function closestWindow(windows: readonly RateLimitWindow[]): RateLimitWindow | undefined {
  return [...windows].sort((a, b) => windowShare(b) - windowShare(a))[0]
}

/**
 * The X-RateLimit-* headers of a window and Retry-After: `retryAfter` = seconds on a 429
 * (otherwise "—" with a "429 only" badge); `notes` adds what each value means.
 */
export function limitHeaders(
  window: RateLimitWindow,
  {
    retryAfter,
    notes = true,
    locale = "en-US",
  }: { retryAfter?: number; notes?: boolean; locale?: string } = {},
): HeaderEntry[] {
  const reset = formatTime(window.resetAt, { locale, seconds: window.window !== "day" })
  return [
    {
      name: "X-RateLimit-Limit",
      value: String(window.limit),
      note: notes ? `requests ${WINDOW_PER[window.window]}` : undefined,
    },
    {
      name: "X-RateLimit-Remaining",
      value: String(Math.max(0, window.limit - window.used)),
      note: notes ? `left ${WINDOW_NOW[window.window]}` : undefined,
    },
    {
      name: "X-RateLimit-Reset",
      value: String(window.resetAt),
      note: notes ? `${reset} UTC, Unix seconds` : undefined,
    },
    {
      name: "Retry-After",
      value: retryAfter === undefined ? "—" : String(retryAfter),
      note:
        retryAfter === undefined && notes ? (
          <>
            <ApiBadge tone="warn" className="mr-2 font-sans">
              429 only
            </ApiBadge>
            seconds to wait before retrying
          </>
        ) : undefined,
    },
  ]
}

/** "100 / min". */
export function limitRate(window: RateLimitWindow, locale = "en-US"): string {
  return `${formatCount(window.limit, locale)} / ${WINDOW_UNIT[window.window]}`
}
