import { cn } from "@/lib/utils"

import { NO_DATA_FILL, TONE_FILL } from "./tones"

// Copyright (c) 2026 AuthUI · shared file d9e6f472 · MIT License · https://authui.pro/license

/**
 * One bar's meaning, fixed everywhere and always in a legend: ok = delivered / 2xx, partial =
 * delivered after retries (attempt strips) or some failures (day strips), failed, none = no data
 * or not sent (a shorter grey bar).
 */
export type BarState = "ok" | "partial" | "failed" | "none"

export interface DayBar {
  state: BarState
  /** Shown as the bar's tooltip: "Nov 26 · 99.2% delivered". */
  label?: string
}

const FILL: Record<BarState, string> = {
  ok: TONE_FILL.ok,
  partial: TONE_FILL.warn,
  failed: TONE_FILL.bad,
  none: NO_DATA_FILL,
}

const WORD: Record<BarState, string> = {
  ok: "Delivered",
  partial: "Partial",
  failed: "Failed",
  none: "No data",
}

/**
 * A strip of day (or attempt) bars, oldest first. `size` fixes the width so strips line up:
 * `d30` 30 days in 119px, `d14` 14 days in 110px, `fluid` fills the row. `muted` keeps the
 * history but drops the colour (a disabled endpoint). `label` is the summary a screen reader
 * hears: "30 days, 2 with failures".
 */
export function DayBars({
  days,
  size = "fluid",
  muted = false,
  label,
  className,
}: {
  days: readonly (BarState | DayBar)[]
  size?: "d30" | "d14" | "fluid"
  muted?: boolean
  label: string
  className?: string
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "flex h-6 min-w-0 items-end",
        size === "d30" && "w-[119px] flex-none gap-px",
        size === "d14" && "w-[110px] flex-none gap-0.5",
        size === "fluid" && "gap-0.5",
        className,
      )}
    >
      {days.map((day, index) => {
        const bar = typeof day === "string" ? { state: day } : day
        return (
          <i
            key={index}
            title={bar.label}
            className={cn(
              "block",
              bar.state === "none" ? "h-1/4 min-h-1" : "h-full",
              muted ? NO_DATA_FILL : FILL[bar.state],
              size === "d30" && "w-[3px] flex-none rounded-[1px]",
              size === "d14" && "w-1.5 flex-none rounded-xs",
              size === "fluid" && "max-w-2 min-w-0.5 flex-1 rounded-xs",
            )}
          />
        )
      })}
    </div>
  )
}

/** The legend for `DayBars`: the states shown, with their words (override with `labels`). */
export function DayBarsLegend({
  states = ["ok", "partial", "failed", "none"],
  labels,
  className,
}: {
  states?: readonly BarState[]
  labels?: Partial<Record<BarState, string>>
  className?: string
}) {
  return (
    <ul
      className={cn(
        "text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs",
        className,
      )}
    >
      {states.map((state) => (
        <li key={state} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn("w-1.5 rounded-xs", state === "none" ? "h-1" : "h-3", FILL[state])}
          />
          {labels?.[state] ?? WORD[state]}
        </li>
      ))}
    </ul>
  )
}
