"use client"

import { useId, useState } from "react"

import { ArrowRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import {
  formatCount,
  formatDay,
  formatPercent,
  formatTime,
  formatMs,
} from "../api-kit/format"
import {
  EnvBadge,
  MethodBadge,
} from "../api-kit/status-badge"
import type { Environment, HttpMethod, UsagePoint } from "../api-kit/types"
import {
  bucketOf,
  bucketLabel,
  rangeLabel,
  RangeTabs,
  UsageArea,
  type UsageRange,
} from "../api-usage-kit/usage-area"

// Copyright (c) 2026 AuthUI · api-usage-today 1.0.0 · MIT License · https://authui.pro/license

const ERROR_MARKS = "dots"

/** Requests of one HTTP method in the shown range. */
export interface MethodCount {
  method: HttpMethod
  requests: number
}

export interface ApiUsageTodayProps {
  /**
   * Buckets of the shown range, oldest first: hours for 24h, days for 7d / 30d. `clientErrors`
   * (4xx) and `serverErrors` (5xx) feed the error row and the red dots.
   */
  points: readonly UsagePoint[]
  /** Which traffic this is (the badge next to the title). */
  environment?: Environment
  p95Ms?: number
  range?: UsageRange
  defaultRange?: UsageRange
  /** Load the buckets of another range (keep `points` and `methods` in step). */
  onRangeChange?: (range: UsageRange) => void
  /** Requests per method in the shown range, largest first. */
  methods?: readonly MethodCount[]
  onViewLogs?: () => void
  locale?: string
  className?: string
}

/**
 * A small requests card for an overview page: the total of the last 24 hours (or 7 / 30 days)
 * with its environment and p95, a line per hour with red dots where 5xx happened, 4xx / 5xx and
 * the error rate, requests by method and View logs. Your backend sends the buckets.
 */
export function ApiUsageToday({
  points,
  environment = "live",
  p95Ms,
  range,
  defaultRange = "24h",
  onRangeChange,
  methods = [],
  onViewLogs,
  locale = "en-US",
  className,
}: ApiUsageTodayProps) {
  const titleId = useId()
  const [ownRange, setOwnRange] = useState<UsageRange>(defaultRange)
  const shownRange = range ?? ownRange
  const bucket = bucketOf(shownRange)
  const total = points.reduce((sum, point) => sum + point.requests, 0)
  const first = points[0]
  const client = points.reduce((sum, p) => sum + (p.clientErrors ?? 0), 0)
  const server = points.reduce((sum, p) => sum + (p.serverErrors ?? 0), 0)
  const failing = points.filter((p) => (p.serverErrors ?? 0) > 0)
  const methodTotal = methods.reduce((sum, m) => sum + m.requests, 0)

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "bg-card text-card-foreground grid w-full max-w-[25rem] grid-cols-[minmax(0,1fr)] gap-4 rounded-xl border p-6 text-sm shadow-sm max-sm:p-4",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="grid min-w-0 gap-1">
          <h2
            id={titleId}
            className="text-muted-foreground flex items-center gap-2 text-[13px] font-normal"
          >
            {rangeLabel(shownRange)}
            <EnvBadge environment={environment} />
          </h2>
          <p className="text-[1.75rem] leading-tight font-semibold tracking-tight tabular-nums">
            {formatCount(total, locale)}
          </p>
          {first && (
            <p className="text-muted-foreground text-xs tabular-nums">
              {bucket === "hour"
                ? `since ${formatTime(first.at, { locale, seconds: false })} UTC`
                : `since ${formatDay(first.at, { locale })}`}
              {p95Ms !== undefined && ` · p95 ${formatMs(p95Ms, locale)}`}
            </p>
          )}
        </div>
        <RangeTabs
          value={shownRange}
          onValueChange={(next) => {
            setOwnRange(next)
            onRangeChange?.(next)
          }}
        />
      </header>

      <UsageArea
        key={shownRange}
        points={points}
        bucket={bucket}
        errors={ERROR_MARKS}
        height={120}
        label={`Requests per ${bucket}, ${rangeLabel(shownRange).toLowerCase()}`}
        locale={locale}
      />

      <dl className="m-0 grid grid-cols-3 rounded-lg border">
        <div className="grid gap-0.5 px-3 py-2">
          <dt className="text-muted-foreground text-xs">4xx</dt>
          <dd className="m-0 text-base font-semibold tabular-nums">
            {formatCount(client, locale)}
          </dd>
        </div>
        <div className="grid gap-0.5 border-l px-3 py-2">
          <dt className="text-muted-foreground text-xs">5xx</dt>
          <dd className="m-0 text-base font-semibold tabular-nums">
            {formatCount(server, locale)}
          </dd>
        </div>
        <div className="grid gap-0.5 border-l px-3 py-2">
          <dt className="text-muted-foreground text-xs">Error rate</dt>
          <dd className="m-0 text-base font-semibold tabular-nums">
            {formatPercent(total > 0 ? (client + server) / total : 0, locale)}
            <span className="text-muted-foreground ml-1 text-xs font-normal">
              {formatCount(client + server, locale)}
            </span>
          </dd>
        </div>
      </dl>

      {methods.length > 0 && (
        <div className="grid gap-2">
          <h3 className="flex justify-between text-[13px] font-medium">
            By method
            <span className="text-muted-foreground font-normal">requests · share</span>
          </h3>
          <ul className="grid gap-2">
            {methods.map((m) => {
              const share = methodTotal > 0 ? m.requests / methodTotal : 0
              return (
                <li
                  key={m.method}
                  className="grid grid-cols-[4rem_1fr_3rem_2.25rem] items-center gap-3 text-[13px]"
                >
                  <MethodBadge method={m.method} className="min-w-0 justify-self-start" />
                  <span aria-hidden="true" className="bg-muted h-2 overflow-hidden rounded-full">
                    <span
                      className="block h-full rounded-full bg-blue-500 dark:bg-blue-400"
                      style={{ width: `${String(share * 100)}%` }}
                    />
                  </span>
                  <span className="text-right tabular-nums">{formatCount(m.requests, locale)}</span>
                  <span className="text-muted-foreground text-right text-xs tabular-nums">
                    {formatPercent(share, locale, 0)}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <footer className="text-muted-foreground flex items-center justify-between gap-2 border-t pt-3 text-[13px]">
        <span className="min-w-0">
          {failing.length > 0 && (
            <>
              <span
                aria-hidden="true"
                className="mr-1.5 inline-block size-2 rounded-full bg-red-600 dark:bg-red-400"
              />
              {failing.length > 3
                ? `5xx in ${String(failing.length)} ${bucket}s`
                : `5xx ${bucket === "hour" ? "at" : "on"} ${failing.map((p) => bucketLabel(p.at, bucket, locale)).join(", ")}`}
            </>
          )}
        </span>
        {onViewLogs && (
          <Button
            type="button"
            variant="link"
            onClick={onViewLogs}
            className="text-foreground h-auto flex-none gap-1 p-0 text-[13px]"
          >
            View logs
            <ArrowRightIcon className="size-3.5" />
          </Button>
        )}
      </footer>
    </section>
  )
}
