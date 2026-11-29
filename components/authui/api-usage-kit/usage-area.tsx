"use client"

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"

import { FlaskConicalIcon } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { cn } from "@/lib/utils"

import { formatCompact, formatCount, formatDay, formatTime } from "../api-kit/format"
import { TONE_STROKE, TONE_SVG_FILL } from "../api-kit/tones"
import type { Environment, UsagePoint } from "../api-kit/types"

// Copyright (c) 2026 AuthUI · shared file 7366f3b2 · MIT License · https://authui.pro/license

/** The ranges a usage chart offers. */
export type UsageRange = "24h" | "7d" | "30d"

export const USAGE_RANGES: readonly UsageRange[] = ["24h", "7d", "30d"]

/** A bucket of the chart: an hour (24h) or a day (7d, 30d). */
export type UsageBucket = "hour" | "day"

const BUCKET_SECONDS: Record<UsageBucket, number> = { hour: 3600, day: 86400 }

/** "Last 24 hours", "Last 7 days", "Last 30 days". */
export function rangeLabel(range: UsageRange): string {
  return range === "24h" ? "Last 24 hours" : range === "7d" ? "Last 7 days" : "Last 30 days"
}

/** Hours for 24h, days otherwise. */
export function bucketOf(range: UsageRange): UsageBucket {
  return range === "24h" ? "hour" : "day"
}

/** 4xx + 5xx of a bucket. */
export function errorsOf(point: UsagePoint): number {
  return point.errors ?? (point.clientErrors ?? 0) + (point.serverErrors ?? 0)
}

/** A bucket as people read it: "Thu, Nov 26" or "09:00". Times are Unix seconds, UTC. */
export function bucketLabel(at: number, bucket: UsageBucket, locale = "en-US"): string {
  if (bucket === "hour") return formatTime(at, { locale, seconds: false })
  return new Date(at * 1000).toLocaleDateString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
}

/** 4 steps from 0 to a round top: 3,900 → 0 · 1K · 2K · 3K · 4K. */
function scale(max: number): { top: number; step: number } {
  if (max <= 0) return { top: 4, step: 1 }
  const raw = max / 4
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * magnitude >= raw) ?? 10) * magnitude
  return { top: step * 4, step }
}

function axisNumber(value: number, locale: string): string {
  return formatCompact(value, locale).toLowerCase()
}

/** The width of an element, followed as it resizes (`fallback` until it is measured). */
function useWidth(fallback: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(fallback)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.max(160, Math.round(entry.contentRect.width)))
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return { ref, width }
}

/**
 * Requests over time as an area in plain SVG: a 4-step axis, the error count as a red line
 * (`errors="line"`) or red dots on the buckets with 5xx (`errors="dots"`), the buckets still to
 * come shaded after a dashed "Today" mark (`slots` > points), and a tooltip on hover, tap or
 * the arrow keys. Points are oldest first; request volume is blue, errors red.
 */
export function UsageArea({
  points,
  bucket,
  slots,
  errors = "line",
  height = 190,
  defaultActive,
  nowLabel = bucket === "hour" ? "Now" : "Today",
  label,
  locale = "en-US",
  className,
}: {
  points: readonly UsagePoint[]
  bucket: UsageBucket
  /** Buckets on the axis (at least the points); the ones after the last point are shaded. */
  slots?: number
  errors?: "line" | "dots" | "none"
  height?: number
  /** Index of the bucket whose tooltip shows until the pointer moves. */
  defaultActive?: number
  nowLabel?: string
  /** What the chart shows, for screen readers: "Requests per day, last 30 days". */
  label: string
  locale?: string
  className?: string
}) {
  const { ref, width } = useWidth(640)
  const [active, setActive] = useState<number | null>(defaultActive ?? null)
  const count = Math.max(slots ?? 0, points.length, 2)
  const last = points.length - 1
  const { top, step } = scale(Math.max(...points.map((point) => point.requests), 0))
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step)
  const left = Math.max(28, Math.max(...ticks.map((t) => axisNumber(t, locale).length)) * 7 + 16)
  const right = 4
  const plotTop = 8
  const plotBottom = height - 24
  const x = (i: number) => left + (i * (width - left - right)) / (count - 1)
  const y = (value: number) => plotBottom - (value / top) * (plotBottom - plotTop)
  const at = (i: number) => (points[0]?.at ?? 0) + i * BUCKET_SECONDS[bucket]
  const tick = (i: number) =>
    bucket === "hour" ? formatTime(at(i), { locale, seconds: false }) : formatDay(at(i), { locale })

  const line = points.map(
    (p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.requests).toFixed(1)}`,
  )
  const errorLine = points.map(
    (p, i) =>
      `${i ? "L" : "M"}${x(i).toFixed(1)} ${Math.min(y(errorsOf(p)), plotBottom - 2).toFixed(1)}`,
  )
  const future = count - 1 > last && last >= 0

  // Labels: every 6 hours or every week (every other day for a week), the last point as "Today",
  // the end of the axis when it lies ahead; regular labels too close to those two are dropped.
  const every = bucket === "hour" ? 6 : count <= 8 ? 2 : 7
  const fixed = [
    ...(last >= 0 ? [{ i: last, text: nowLabel }] : []),
    ...(future ? [{ i: count - 1, text: tick(count - 1) }] : []),
  ]
  const labels = [
    ...Array.from({ length: Math.floor(Math.max(last, 0) / every) + 1 }, (_, n) => n * every)
      .filter((i) => fixed.every((f) => Math.abs(x(f.i) - x(i)) >= 56))
      .map((i) => ({ i, text: tick(i) })),
    ...fixed,
  ]

  const shown = active !== null ? points[active] : undefined
  const tipLeft = active !== null ? x(active) : 0
  const tipOnLeft = tipLeft > width / 2

  function pick(event: PointerEvent<SVGSVGElement>) {
    if (last < 0) return
    const box = event.currentTarget.getBoundingClientRect()
    const px = event.clientX - box.left
    const i = Math.round(((px - left) * (count - 1)) / (width - left - right))
    setActive(Math.min(last, Math.max(0, i)))
  }

  function move(event: KeyboardEvent<HTMLDivElement>) {
    if (last < 0) return
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    const from = active ?? last
    setActive(Math.min(last, Math.max(0, from + (event.key === "ArrowLeft" ? -1 : 1))))
  }

  const summary = shown
    ? `${bucketLabel(shown.at, bucket, locale)}: ${formatCount(shown.requests, locale)} requests${
        errors === "none" ? "" : `, ${formatCount(errorsOf(shown), locale)} errors`
      }`
    : ""

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      tabIndex={0}
      onKeyDown={move}
      onBlur={() => setActive(null)}
      className={cn(
        "focus-visible:ring-ring/50 relative w-full min-w-0 rounded-md outline-none focus-visible:ring-[3px]",
        className,
      )}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        aria-hidden="true"
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setActive(null)}
        className="block touch-pan-y overflow-visible"
      >
        {ticks.map((value) => (
          <g key={value}>
            <line
              x1={left}
              x2={width - right}
              y1={y(value)}
              y2={y(value)}
              strokeWidth={1}
              className="stroke-border"
            />
            <text
              x={left - 8}
              y={y(value) + 4}
              textAnchor="end"
              className="fill-muted-foreground text-xs tabular-nums"
            >
              {axisNumber(value, locale)}
            </text>
          </g>
        ))}
        {points.length > 1 && (
          <>
            <path
              d={`${line.join(" ")} L${x(last).toFixed(1)} ${String(plotBottom)} L${String(left)} ${String(plotBottom)} Z`}
              className={cn("stroke-none opacity-15", TONE_SVG_FILL.info)}
            />
            <path
              d={line.join(" ")}
              fill="none"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={TONE_STROKE.info}
            />
          </>
        )}
        {errors === "line" && points.length > 1 && (
          <path
            d={errorLine.join(" ")}
            fill="none"
            strokeWidth={1.5}
            strokeLinejoin="round"
            className={TONE_STROKE.bad}
          />
        )}
        {errors === "dots" &&
          points.map((p, i) =>
            (p.serverErrors ?? 0) > 0 ? (
              <circle
                key={p.at}
                cx={x(i)}
                cy={y(p.requests)}
                r={3.5}
                strokeWidth={2}
                className={cn("stroke-card", TONE_SVG_FILL.bad)}
              />
            ) : null,
          )}
        {future && (
          <>
            <rect
              x={x(last)}
              y={plotTop}
              width={width - right - x(last)}
              height={plotBottom - plotTop}
              className="fill-muted opacity-60"
            />
            <line
              x1={x(last)}
              x2={x(last)}
              y1={plotTop}
              y2={plotBottom}
              strokeDasharray="3 3"
              className="stroke-muted-foreground opacity-60"
            />
          </>
        )}
        {shown && active !== null && (
          <g>
            <line
              x1={x(active)}
              x2={x(active)}
              y1={plotTop}
              y2={plotBottom}
              className="stroke-foreground/25"
            />
            <circle
              cx={x(active)}
              cy={y(shown.requests)}
              r={4}
              strokeWidth={2}
              className={cn("stroke-card", TONE_SVG_FILL.info)}
            />
            {errors === "line" && (
              <circle
                cx={x(active)}
                cy={Math.min(y(errorsOf(shown)), plotBottom - 2)}
                r={3.5}
                strokeWidth={2}
                className={cn("stroke-card", TONE_SVG_FILL.bad)}
              />
            )}
          </g>
        )}
        {labels.map(({ i, text }) => (
          <text
            key={`${String(i)}:${text}`}
            x={x(i)}
            y={height - 6}
            textAnchor={i === 0 ? "start" : i === count - 1 ? "end" : "middle"}
            className="fill-muted-foreground text-xs tabular-nums"
          >
            {text}
          </text>
        ))}
      </svg>
      {shown && active !== null && (
        <div
          aria-hidden="true"
          className="bg-popover text-popover-foreground pointer-events-none absolute grid w-40 gap-1 rounded-lg border px-3 py-2 text-xs shadow-md"
          style={{
            left: tipLeft,
            top: Math.max(plotTop, Math.min(y(shown.requests) + 16, plotBottom - 72)),
            transform: tipOnLeft ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
          }}
        >
          <span className="font-semibold">{bucketLabel(shown.at, bucket, locale)}</span>
          <span className="text-muted-foreground flex justify-between gap-2">
            Requests
            <span className="text-foreground tabular-nums">
              {formatCount(shown.requests, locale)}
            </span>
          </span>
          {errors !== "none" && (
            <span className="text-muted-foreground flex justify-between gap-2">
              Errors
              <span className="text-foreground tabular-nums">
                {formatCount(errorsOf(shown), locale)}
              </span>
            </span>
          )}
        </div>
      )}
      <span aria-live="polite" className="sr-only">
        {summary}
      </span>
    </div>
  )
}

/** The legend under a chart: Requests (blue) and, when shown, Errors (red). */
export function UsageLegend({
  errors = true,
  className,
}: {
  errors?: boolean
  className?: string
}) {
  return (
    <div
      className={cn("text-muted-foreground flex justify-end gap-4 text-xs", className)}
      aria-hidden="true"
    >
      <span className="inline-flex items-center gap-1.5">
        <span className="h-0.5 w-2.5 rounded-full bg-blue-500 dark:bg-blue-400" />
        Requests
      </span>
      {errors && (
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-2.5 rounded-full bg-red-600 dark:bg-red-400" />
          Errors
        </span>
      )}
    </div>
  )
}

/** 24h · 7d · 30d as 32px tabs. */
export function RangeTabs({
  value,
  onValueChange,
  ranges = USAGE_RANGES,
  disabled = false,
  className,
}: {
  value: UsageRange
  onValueChange: (range: UsageRange) => void
  ranges?: readonly UsageRange[]
  disabled?: boolean
  className?: string
}) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => onValueChange(next as UsageRange)}
      className={cn(disabled && "opacity-55", className)}
    >
      <TabsList aria-label="Range" className="h-8">
        {ranges.map((range) => (
          <TabsTrigger
            key={range}
            value={range}
            disabled={disabled}
            className="px-2.5 tabular-nums"
          >
            {range}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

/** Test → Live as 32px tabs: which traffic the chart shows. */
export function EnvironmentTabs({
  value,
  onValueChange,
  className,
}: {
  value: Environment
  onValueChange: (environment: Environment) => void
  className?: string
}) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => onValueChange(next as Environment)}
      className={className}
    >
      <TabsList aria-label="Environment" className="h-8">
        <TabsTrigger value="test" className="px-2.5">
          <FlaskConicalIcon className="size-3.5" />
          Test
        </TabsTrigger>
        <TabsTrigger value="live" className="px-2.5">
          Live
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
