"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import { DailyLimitStopwatchSceneArt } from "../illustrations/daily-limit-stopwatch-scene-art"
import { formatCount, formatTime } from "../api-kit/format"
import { HeaderTable } from "../api-kit/header-table"
import { HttpStatus } from "../api-kit/status-badge"
import type { ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"
import {
  closestWindow,
  limitHeaders,
  WINDOW_NOW,
  type LimitKey,
  type LimitRequest,
  type LimitWindow,
} from "../api-usage-kit/rate-limit-parts"
import { RequestLimitDialog } from "../api-usage-kit/request-limit-dialog"

// Copyright (c) 2026 AuthUI · rate-limit-reached 1.0.0 · MIT License · https://authui.pro/license

export interface RateLimitReachedProps {
  /** The key at its limit, with its windows right now. */
  limitKey: LimitKey
  /** The window that ran out (default: the one closest to its limit). */
  window?: LimitWindow
  /** Unix seconds the numbers were read at (default: the browser's clock). */
  now?: number
  /** Tick the Retry in countdown every second (default true). */
  live?: boolean
  /** Opens your request logs filtered to the 429s. */
  onViewRejected?: () => void
  /** Sends "Request a higher limit" to your backend. */
  onRequestLimit: (request: LimitRequest) => ApiResult
  requestOpen?: boolean
  onRequestOpenChange?: (open: boolean) => void
  requestDefaults?: { limits?: Partial<Record<LimitWindow, number>>; reason?: string }
  locale?: string
  className?: string
}

/**
 * The 429 state of a key: which window ran out, a live Retry in countdown, how many requests were
 * rejected, the headers clients get meanwhile, and the ways out (the rejected requests, a higher
 * limit). Your backend sends the key's windows.
 */
export function RateLimitReached({
  limitKey,
  window: windowId,
  now: start,
  live = true,
  onViewRejected,
  onRequestLimit,
  requestOpen,
  onRequestOpenChange,
  requestDefaults,
  locale = "en-US",
  className,
}: RateLimitReachedProps) {
  const titleId = useId()
  const now = useNow(start, live ? 1000 : undefined)
  const window =
    limitKey.windows.find((w) => w.window === windowId) ?? closestWindow(limitKey.windows)
  const [ownOpen, setOwnOpen] = useState(false)
  const open = requestOpen ?? ownOpen
  const setOpen = (next: boolean) => {
    setOwnOpen(next)
    onRequestOpenChange?.(next)
  }
  if (!window) return null
  const retry = Math.max(0, window.resetAt - now)

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "bg-card text-card-foreground grid w-full max-w-[27.5rem] gap-4 rounded-xl border p-6 text-sm shadow-sm",
        className,
      )}
    >
      <DailyLimitStopwatchSceneArt className="justify-self-center" />
      <div className="grid justify-items-center gap-1.5 text-center">
        <HttpStatus code={429} reason="Too Many Requests" />
        <h2 id={titleId} className="mt-1 text-xl font-semibold tracking-tight">
          Rate limit reached
        </h2>
        <p className="text-muted-foreground text-balance">
          <span className="text-foreground font-medium">{limitKey.name}</span> sent{" "}
          {formatCount(window.used, locale)} of {formatCount(window.limit, locale)} requests{" "}
          {WINDOW_NOW[window.window]}. New requests are rejected until the window resets.
        </p>
      </div>
      <dl className="m-0 grid grid-cols-2 rounded-lg border">
        <div className="grid gap-0.5 px-4 py-3">
          <dt className="text-muted-foreground text-xs">Retry in</dt>
          <dd aria-live="polite" className="m-0 text-lg font-semibold tracking-tight tabular-nums">
            {retry < 60 ? `${String(retry)} s` : `${String(Math.ceil(retry / 60))} min`}
          </dd>
          <dd className="text-muted-foreground m-0 text-xs tabular-nums">
            resets {formatTime(window.resetAt, { locale })} UTC
          </dd>
        </div>
        {window.rejected !== undefined && (
          <div className="grid gap-0.5 border-l px-4 py-3">
            <dt className="text-muted-foreground text-xs">Rejected</dt>
            <dd className="m-0 text-lg font-semibold tracking-tight tabular-nums">
              {formatCount(window.rejected, locale)}
            </dd>
            <dd className="text-muted-foreground m-0 text-xs">in the last {window.window}</dd>
          </div>
        )}
      </dl>
      <div className="grid gap-2">
        <p className="text-muted-foreground text-[13px]">Headers on the 429 response</p>
        <HeaderTable
          rows={limitHeaders(window, { retryAfter: retry, notes: false, locale })}
          label="Headers on the 429 response"
        />
      </div>
      <div className="grid gap-2">
        {onViewRejected && (
          <Button type="button" onClick={onViewRejected} className="w-full">
            View rejected requests
          </Button>
        )}
        <Button type="button" variant="outline" onClick={() => setOpen(true)} className="w-full">
          Request higher limit
        </Button>
      </div>
      <RequestLimitDialog
        open={open}
        onOpenChange={setOpen}
        keys={[limitKey]}
        onSubmit={onRequestLimit}
        defaultLimits={requestDefaults?.limits}
        defaultReason={requestDefaults?.reason}
        locale={locale}
      />
    </section>
  )
}
