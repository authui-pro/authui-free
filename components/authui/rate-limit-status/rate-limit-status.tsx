"use client"

import { useId, useState } from "react"

import { RotateCcwIcon, ClockIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import { formatCount, formatDateTime, formatPercent, formatTime } from "../api-kit/format"
import { HeaderTable } from "../api-kit/header-table"
import { KeyPicker } from "../api-kit/key-picker"
import { ApiBadge, HttpStatus } from "../api-kit/status-badge"
import { shareTone } from "../api-kit/tones"
import type { RateLimitWindow } from "../api-kit/types"
import { UsageMeter } from "../api-kit/usage-meter"
import type { ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"
import {
  closestWindow,
  limitHeaders,
  WINDOW_LABEL,
  windowShare,
  type LimitKey,
  type LimitRequest,
  type LimitWindow,
} from "../api-usage-kit/rate-limit-parts"
import { RequestLimitDialog } from "../api-usage-kit/request-limit-dialog"

// Copyright (c) 2026 AuthUI · rate-limit-status 1.0.0 · MIT License · https://authui.pro/license

/** The windows this card shows, in order. */
const WINDOWS: readonly RateLimitWindow["window"][] = ["minute", "day"]

/** "6 h 12 min", "23 s". */
function until(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  if (s < 60) return `${String(s)} s`
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return h > 0 ? `${String(h)} h ${String(m)} min` : `${String(m)} min`
}

export interface RateLimitStatusProps {
  /** Your keys and their windows right now (used, limit, reset). */
  keys: readonly LimitKey[]
  keyId?: string
  defaultKeyId?: string
  onKeyChange?: (keyId: string) => void
  /** Unix seconds the numbers were read at (default: the browser's clock). */
  now?: number
  /** Tick the reset countdowns every second (default true). */
  live?: boolean
  /** Sends "Request a higher limit" to your backend. */
  onRequestLimit: (request: LimitRequest) => ApiResult
  /** The dialog's open state, when you control it. */
  requestOpen?: boolean
  onRequestOpenChange?: (open: boolean) => void
  /** What the dialog starts with. */
  requestDefaults?: { limits?: Partial<Record<LimitWindow, number>>; reason?: string }
  locale?: string
  className?: string
}

/**
 * A key's rate limits right now: a tile per window with its meter (80% mark), the reset
 * countdown, the X-RateLimit-* headers clients read and a Request higher limit dialog. Your
 * backend sends the windows; nothing here calls it except the request callback.
 */
export function RateLimitStatus({
  keys,
  keyId,
  defaultKeyId,
  onKeyChange,
  now: start,
  live = true,
  onRequestLimit,
  requestOpen,
  onRequestOpenChange,
  requestDefaults,
  locale = "en-US",
  className,
}: RateLimitStatusProps) {
  const titleId = useId()
  const now = useNow(start, live ? 1000 : undefined)
  const [ownKey, setOwnKey] = useState(defaultKeyId ?? keys[0]?.id ?? "")
  const chosenId = keyId ?? ownKey
  const key = keys.find((k) => k.id === chosenId) ?? keys[0]
  const windows = WINDOWS.flatMap((id) => key?.windows.filter((w) => w.window === id) ?? [])
  const closest = closestWindow(windows)
  const [ownOpen, setOwnOpen] = useState(false)
  const open = requestOpen ?? ownOpen
  const setOpen = (next: boolean) => {
    setOwnOpen(next)
    onRequestOpenChange?.(next)
  }

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "bg-card text-card-foreground w-full max-w-[42.5rem] rounded-xl border text-sm shadow-sm",
        className,
      )}
    >
      <header className="grid gap-4 p-6 pb-4 max-sm:px-4">
        <div className="grid gap-1.5">
          <h2 id={titleId} className="text-base leading-none font-semibold">
            Rate limits
          </h2>
          <p className="text-muted-foreground">
            Limits apply per API key. Requests over a limit get <HttpStatus code={429} />.
          </p>
        </div>
        {keys.length > 0 && (
          <KeyPicker
            keys={keys}
            value={key?.id ?? null}
            onValueChange={(next) => {
              setOwnKey(next)
              onKeyChange?.(next)
            }}
            className="justify-self-start"
          />
        )}
      </header>

      <div
        className={cn(
          "grid gap-3 px-6 pb-6 max-sm:grid-cols-1 max-sm:px-4",
          windows.length > 1 && "grid-cols-2",
        )}
      >
        {windows.map((window) => {
          const share = windowShare(window)
          const tone = shareTone(share)
          const left = window.resetAt - now
          return (
            <div
              key={window.window}
              className={cn(
                "grid gap-3 rounded-lg border p-4",
                tone === "warn" && "border-amber-600/35 bg-amber-500/6 dark:border-amber-400/35",
                tone === "bad" && "border-red-600/35 bg-red-500/6 dark:border-red-400/35",
              )}
            >
              <div className="text-muted-foreground flex items-center justify-between gap-2 text-[13px]">
                {WINDOW_LABEL[window.window]}
                <ApiBadge tone={tone} className="tabular-nums">
                  {formatPercent(share, locale, 0)}
                  {tone === "warn" && " · close to limit"}
                  {tone === "bad" && " · limit reached"}
                </ApiBadge>
              </div>
              <p className="flex items-baseline gap-1.5 tabular-nums">
                <span className="text-2xl leading-none font-semibold tracking-tight">
                  {formatCount(window.used, locale)}
                </span>
                <span className="text-muted-foreground">
                  of {formatCount(window.limit, locale)} requests
                </span>
              </p>
              <UsageMeter
                value={window.used}
                max={window.limit}
                mark={0.8}
                tone={tone}
                label={`${WINDOW_LABEL[window.window]}: ${formatCount(window.used, locale)} of ${formatCount(window.limit, locale)}`}
              />
              <p className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-[13px]">
                {left < 3600 ? (
                  <>
                    <RotateCcwIcon className="size-3.5" />
                    Resets in{" "}
                    <b className="text-foreground font-medium tabular-nums">{until(left)}</b>
                  </>
                ) : (
                  <>
                    <ClockIcon className="size-3.5" />
                    Resets at{" "}
                    <b className="text-foreground font-medium tabular-nums">
                      {formatTime(window.resetAt, { locale, seconds: false })} UTC
                    </b>
                    <span className="tabular-nums">· in {until(left)}</span>
                  </>
                )}
              </p>
            </div>
          )
        })}
      </div>

      {closest && (
        <div className="grid gap-3 border-t p-6 max-sm:px-4">
          <div className="grid gap-1">
            <h3 className="text-sm font-semibold">Response headers</h3>
            <p className="text-muted-foreground text-[13px]">
              Every response carries the limit that&apos;s closest to running out.
            </p>
          </div>
          <HeaderTable rows={limitHeaders(closest, { locale })} label="Rate limit headers" />
        </div>
      )}

      <footer className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4 text-[13px] max-sm:px-4">
        <span className="tabular-nums">
          {live ? "Updated live" : "As of"} ·{" "}
          {formatDateTime(now, { locale, year: true, zone: true })}
        </span>
        <Button type="button" variant="outline" onClick={() => setOpen(true)}>
          Request higher limit
        </Button>
      </footer>
      <RequestLimitDialog
        open={open}
        onOpenChange={setOpen}
        keys={keys}
        keyId={key?.id}
        onSubmit={onRequestLimit}
        defaultLimits={requestDefaults?.limits}
        defaultReason={requestDefaults?.reason}
        locale={locale}
      />
    </section>
  )
}
