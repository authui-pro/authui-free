"use client"

import { useId, useState } from "react"

import { ArrowRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import { FirstRequestRocketTonalArt } from "../illustrations/first-request-rocket-tonal-art"
import { CodeBlock } from "../api-kit/code-block"
import {
  formatCount,
  formatDate,
  formatDay,
  formatMs,
  formatPercent,
} from "../api-kit/format"
import type { Environment, UsagePoint, UsageQuota } from "../api-kit/types"
import { UsageMeter } from "../api-kit/usage-meter"
import {
  bucketOf,
  EnvironmentTabs,
  rangeLabel,
  RangeTabs,
  UsageArea,
  UsageLegend,
  type UsageRange,
} from "../api-usage-kit/usage-area"

// Copyright (c) 2026 AuthUI · api-usage-chart 1.0.0 · MIT License · https://authui.pro/license

const ERROR_MARKS = "line"
const SHOW_ERRORS = true
const KPI_COLUMNS = "grid-cols-3"

/** The first request a new account can paste (shown before any traffic). */
const FIRST_REQUEST = `$ curl https://api.example.com/v1/projects \\
  -H "Authorization: Bearer $EXAMPLE_API_KEY" \\
  -H "Example-Version: 2026-10-01"`

export interface ApiUsageChartProps {
  /**
   * Buckets of the shown range and environment, oldest first: hours for 24h, days for 7d / 30d.
   * Split errors into `clientErrors` (4xx) and `serverErrors` (5xx). No requests at all = the
   * empty state.
   */
  points: readonly UsagePoint[]
  /** Buckets on the axis when the range runs past today (the rest is shaded). */
  slots?: number
  /** p95 latency of the range, in ms. */
  p95Ms?: number
  range?: UsageRange
  defaultRange?: UsageRange
  /** Load the buckets of another range (keep `points` in step). */
  onRangeChange?: (range: UsageRange) => void
  environment?: Environment
  defaultEnvironment?: Environment
  onEnvironmentChange?: (environment: Environment) => void
  /** The billing period's quota: 82,400 of 100,000, resets on `periodEnd`. */
  quota?: UsageQuota
  /** Share of the quota that sends an alert (default 0.8), and when it was sent. */
  alertAt?: number
  alertSentAt?: number | null
  onViewLogs?: () => void
  /** Empty state: the quickstart and the way to a first key. */
  onReadQuickstart?: () => void
  onCreateKey?: () => void
  /** The request shown in the empty state. */
  firstRequest?: string
  /** Bucket index whose tooltip shows first. */
  defaultActive?: number
  locale?: string
  className?: string
}

/**
 * API requests over a range as a card: totals, error rate and p95, the requests area with its
 * error line and a tooltip per bucket, Test / Live traffic, and the period's quota with its alert
 * mark. Before the first request it shows a first curl instead. Your backend sends the buckets.
 */
export function ApiUsageChart({
  points,
  slots,
  p95Ms,
  range,
  defaultRange = "30d",
  onRangeChange,
  environment,
  defaultEnvironment = "live",
  onEnvironmentChange,
  quota,
  alertAt = 0.8,
  alertSentAt,
  onViewLogs,
  onReadQuickstart,
  onCreateKey,
  firstRequest = FIRST_REQUEST,
  defaultActive,
  locale = "en-US",
  className,
}: ApiUsageChartProps) {
  const titleId = useId()
  const [ownRange, setOwnRange] = useState<UsageRange>(defaultRange)
  const shownRange = range ?? ownRange
  const [ownEnvironment, setOwnEnvironment] = useState<Environment>(defaultEnvironment)
  const shownEnvironment = environment ?? ownEnvironment
  const bucket = bucketOf(shownRange)
  const total = points.reduce((sum, point) => sum + point.requests, 0)
  const empty = total === 0
  const client = points.reduce((sum, p) => sum + (p.clientErrors ?? 0), 0)
  const server = points.reduce((sum, p) => sum + (p.serverErrors ?? 0), 0)
  const failed = points.reduce(
    (sum, p) => sum + (p.errors ?? (p.clientErrors ?? 0) + (p.serverErrors ?? 0)),
    0,
  )
  const last = points[points.length - 1]

  function changeRange(next: UsageRange) {
    setOwnRange(next)
    onRangeChange?.(next)
  }

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <EnvironmentTabs
        value={shownEnvironment}
        onValueChange={(next) => {
          setOwnEnvironment(next)
          onEnvironmentChange?.(next)
        }}
      />
      <RangeTabs value={shownRange} onValueChange={changeRange} disabled={empty} />
    </div>
  )

  const viewLogs = onViewLogs && (
    <Button
      type="button"
      variant="link"
      onClick={onViewLogs}
      className="text-foreground h-auto gap-1 p-0 text-[13px]"
    >
      View logs
      <ArrowRightIcon className="size-3.5" />
    </Button>
  )

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "bg-card text-card-foreground grid w-full max-w-[45rem] grid-cols-[minmax(0,1fr)] gap-6 rounded-xl border p-6 text-sm shadow-sm max-sm:p-4",
        className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1.5">
          <h2 id={titleId} className="text-base leading-none font-semibold">
            API requests
          </h2>
          {!empty && <p className="text-muted-foreground">{rangeLabel(shownRange)}</p>}
        </div>
        {controls}
      </header>

      {empty ? (
        <div className="relative grid justify-items-center gap-1.5 pb-2 text-center">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 grid h-[220px] content-evenly"
          >
            <span className="border-border block border-t border-dashed" />
            <span className="border-border block border-t border-dashed" />
            <span className="border-border block border-t border-dashed" />
          </div>
          <FirstRequestRocketTonalArt className="relative" />
          <h3 className="relative mt-1 text-lg font-semibold tracking-tight">No requests yet</h3>
          <p className="text-muted-foreground relative max-w-[25rem] text-balance">
            Charts fill in after your first request. Test requests show up in test mode.
          </p>
          <CodeBlock
            code={firstRequest}
            language="shell"
            label="First request"
            className="relative mt-4 w-full max-w-[32.5rem]"
          />
          {(onReadQuickstart ?? onCreateKey) && (
            <div className="relative mt-4 flex flex-wrap justify-center gap-2">
              {onReadQuickstart && (
                <Button type="button" variant="outline" onClick={onReadQuickstart}>
                  Read the quickstart
                </Button>
              )}
              {onCreateKey && (
                <Button type="button" onClick={onCreateKey}>
                  Create API key
                </Button>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          <dl className={cn("m-0 grid gap-3 max-sm:grid-cols-2", KPI_COLUMNS)}>
            <div className="grid content-start gap-1">
              <dt className="text-muted-foreground text-[13px]">Requests</dt>
              <dd className="m-0 text-2xl font-semibold tracking-tight tabular-nums">
                {formatCount(total, locale)}
              </dd>
              {bucket === "day" && last && (
                <span className="text-muted-foreground text-xs tabular-nums">
                  today {formatCount(last.requests, locale)}
                </span>
              )}
            </div>
            <div className="grid content-start gap-1">
              <dt className="text-muted-foreground text-[13px]">Errors</dt>
              <dd className="m-0 text-2xl font-semibold tracking-tight tabular-nums">
                {formatPercent(total > 0 ? failed / total : 0, locale)}
              </dd>
              <span className="text-muted-foreground text-xs tabular-nums">
                {formatCount(failed, locale)} · 4xx {formatCount(client, locale)} · 5xx{" "}
                {formatCount(server, locale)}
              </span>
            </div>
            {p95Ms !== undefined && (
              <div className="grid content-start gap-1">
                <dt className="text-muted-foreground text-[13px]">p95 latency</dt>
                <dd className="m-0 text-2xl font-semibold tracking-tight tabular-nums">
                  {formatMs(p95Ms, locale)}
                </dd>
                <span className="text-muted-foreground text-xs">all endpoints</span>
              </div>
            )}
          </dl>

          <div className="grid gap-2">
            <UsageArea
              key={`${shownRange}:${shownEnvironment}`}
              points={points}
              slots={slots}
              bucket={bucket}
              errors={ERROR_MARKS}
              defaultActive={defaultActive}
              label={`Requests per ${bucket}, ${rangeLabel(shownRange).toLowerCase()}`}
              locale={locale}
            />
            <UsageLegend errors={SHOW_ERRORS} />
          </div>

          {quota ? (
            <div className="grid gap-2 border-t pt-4">
              <div className="flex flex-wrap justify-between gap-3 text-[13px]">
                <span className="font-medium">Quota</span>
                <span className="text-muted-foreground tabular-nums">
                  {formatCount(quota.used, locale)} of {formatCount(quota.limit, locale)} · resets{" "}
                  {formatDate(quota.periodEnd, { locale })}
                </span>
              </div>
              <UsageMeter
                value={quota.used}
                max={quota.limit}
                mark={alertAt}
                warnAt={alertAt}
                label="Requests this period"
              />
              <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="tabular-nums">
                  {formatPercent(
                    quota.limit > 0 ? Math.floor((quota.used / quota.limit) * 100) / 100 : 0,
                    locale,
                    0,
                  )}{" "}
                  used
                  {alertSentAt
                    ? ` · alert at ${formatPercent(alertAt, locale, 0)} sent ${formatDay(alertSentAt, { locale })}`
                    : ` · alert at ${formatPercent(alertAt, locale, 0)}`}
                </span>
                {viewLogs}
              </div>
            </div>
          ) : (
            viewLogs && <div className="-mt-2 flex justify-end">{viewLogs}</div>
          )}
        </>
      )}
    </section>
  )
}
