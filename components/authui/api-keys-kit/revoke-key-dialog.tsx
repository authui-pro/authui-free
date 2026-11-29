"use client"

import { useId, type ReactNode } from "react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"

import { ErrorText } from "../api-kit/error-text"
import { formatCount, formatDate, formatRelative } from "../api-kit/format"
import { InlineCode, KeyPrefix, MethodBadge } from "../api-kit/status-badge"
import { TONE_FILL } from "../api-kit/tones"
import type { ApiKey, HttpMethod } from "../api-kit/types"
import type { ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"
import { RevokeButton, RollInstead, TypedConfirm, useRevoke } from "./revoke-parts"

// Copyright (c) 2026 AuthUI · shared file 56158cf1 · MIT License · https://authui.pro/license

/** What a key did lately: shown so nobody revokes a key that is still busy without knowing. */
export interface KeyUsage {
  /** Requests per day, oldest first (the last 7 days). */
  days: readonly number[]
  /** Where the requests came from, busiest first. */
  ips: readonly { ip: string; requests: number; lastSeenAt: number }[]
  /** The paths it calls most, busiest first. */
  topEndpoints?: readonly { method: HttpMethod; path: string }[]
}

export interface RevokeKeyDialogProps {
  apiKey: Pick<ApiKey, "name" | "prefix" | "last4" | "lastUsedAt">
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Revokes the key on your backend. Return an `ApiError` (or throw) to keep the dialog open. */
  onRevoke: () => ApiResult
  /** After a successful revoke (the dialog has closed). */
  onRevoked?: () => void
  /** The last 7 days: request bars, IPs and most used endpoints. Left out: no usage box. */
  usage?: KeyUsage
  /** IP rows before "+N more" (default 2). */
  ipRows?: number
  /** The person types the key's name before Revoke (default true). */
  typedConfirm?: boolean
  /** Adds "Deploy a replacement first" with a Roll instead link (closes this dialog first). */
  onRoll?: () => void
  /** "Now" for relative times, Unix seconds (default the clock). */
  now?: number
  locale?: string
}

/** Seven small bars for the last 7 days of requests (request volume is blue, never green). */
function WeekBars({ days, label }: { days: readonly number[]; label: string }) {
  const max = Math.max(1, ...days)
  return (
    <div role="img" aria-label={label} className="flex h-8 w-24 flex-none items-end gap-1">
      {days.map((value, index) => (
        <span
          key={index}
          className={cn("flex-1 rounded-sm", TONE_FILL.info)}
          style={{ height: `${String(Math.max(8, Math.round((value / max) * 100)))}%` }}
        />
      ))}
    </div>
  )
}

/**
 * "Revoke “Production server”?": what breaks (anything using the key gets 401 right away), the
 * key's last 7 days when you pass `usage`, the typed confirm and Revoke key. Controlled: open it
 * from a row menu or a danger zone and close it yourself; it stays open while revoking.
 */
export function RevokeKeyDialog({
  apiKey,
  open,
  onOpenChange,
  onRevoke,
  onRevoked,
  usage,
  ipRows = 2,
  typedConfirm = true,
  onRoll,
  now,
  locale = "en-US",
}: RevokeKeyDialogProps) {
  const id = useId()
  const { typed, setTyped, matched, pending, error, change, revoke } = useRevoke({
    name: apiKey.name,
    typedConfirm,
    onOpenChange,
    onRevoke,
    onRevoked,
  })
  const clock = useNow(now)

  const total = usage ? usage.days.reduce((sum, value) => sum + value, 0) : 0
  const shown = usage ? usage.ips.slice(0, ipRows) : []
  const hidden = usage ? usage.ips.slice(ipRows) : []
  const hiddenRequests = hidden.reduce((sum, row) => sum + row.requests, 0)
  const relative = (at: number) => {
    const text = formatRelative(at, { now: clock, locale })
    return clock - at >= 2 * 86400 ? formatDate(at, { locale }) : text
  }

  let usageBox: ReactNode = null
  if (usage) {
    usageBox = (
      <div className="overflow-hidden rounded-lg border text-[13px]">
        <div className="flex items-end justify-between gap-3 p-3">
          <div className="min-w-0">
            <p className="text-xl leading-tight font-semibold tracking-tight tabular-nums">
              {formatCount(total, locale)} requests
            </p>
            <p className="text-muted-foreground text-xs">
              Last 7 days
              {apiKey.lastUsedAt ? ` · last one ${relative(apiKey.lastUsedAt)}` : ""}
            </p>
          </div>
          <WeekBars
            days={usage.days}
            label={`Requests per day, last 7 days: ${usage.days.join(", ")}`}
          />
        </div>
        {usage.ips.length > 0 && (
          <table className="w-full border-collapse">
            <thead className="bg-muted/50 text-muted-foreground text-xs">
              <tr>
                <th className="px-3 py-1.5 text-left font-medium">From IP</th>
                <th className="px-3 py-1.5 text-right font-medium">Requests</th>
                <th className="px-3 py-1.5 text-right font-medium">Last seen</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => (
                <tr key={row.ip} className="border-t">
                  <td className="px-3 py-2 font-mono text-xs">{row.ip}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatCount(row.requests, locale)}
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                    {relative(row.lastSeenAt)}
                  </td>
                </tr>
              ))}
              {hidden.length > 0 && (
                <tr className="border-t">
                  <td colSpan={3} className="text-muted-foreground px-3 py-2 text-xs">
                    +{hidden.length} more ({formatCount(hiddenRequests, locale)}{" "}
                    {hiddenRequests === 1 ? "request" : "requests"})
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
        {usage.topEndpoints && usage.topEndpoints.length > 0 && (
          <p className="text-muted-foreground flex flex-wrap items-center gap-1.5 border-t px-3 py-2 text-xs">
            Most used:
            {usage.topEndpoints.map((endpoint, index) => (
              <span
                key={`${endpoint.method} ${endpoint.path}`}
                className="inline-flex items-center gap-1.5"
              >
                {index > 0 && <span aria-hidden="true">·</span>}
                <MethodBadge method={endpoint.method} auto />
                <span className="text-foreground font-mono">{endpoint.path}</span>
              </span>
            ))}
          </p>
        )}
      </div>
    )
  }

  return (
    <AlertDialog open={open} onOpenChange={change}>
      <AlertDialogContent className="gap-4 sm:max-w-[28.75rem]">
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle className="text-lg font-semibold">
            Revoke “{apiKey.name}”?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Anything using <KeyPrefix prefix={apiKey.prefix} last4={apiKey.last4} /> gets{" "}
            <InlineCode>401 Unauthorized</InlineCode> right away. You can’t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {usageBox}
        {onRoll && (
          <RollInstead
            disabled={pending}
            onRoll={() => {
              change(false)
              onRoll()
            }}
            className="text-muted-foreground"
          />
        )}
        {typedConfirm && (
          <TypedConfirm
            id={`${id}-confirm`}
            name={apiKey.name}
            value={typed}
            onChange={setTyped}
            matched={matched}
            disabled={pending}
          />
        )}
        <ErrorText error={error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <RevokeButton pending={pending} disabled={!matched} onClick={() => void revoke()} />
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
