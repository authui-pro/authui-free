import { cn } from "@/lib/utils"

import { shareTone, TONE_FILL, type Tone } from "./tones"

// Copyright (c) 2026 AuthUI · shared file 3821c591 · MIT License · https://authui.pro/license

/** The meter's tone for a used share: below `warnAt` ok, from it warn, at 100% bad. */
export function meterTone(share: number, warnAt = 0.8): Tone {
  return shareTone(share, warnAt)
}

/**
 * A quota bar (8px): `value` of `max`, shown full past 100%. `mark` draws a tick at that share
 * (e.g. the 80% alert). The tone follows the share (`warnAt`) unless given; pair it with the
 * same tone as the percent badge beside it. `neutral` = the plain foreground bar.
 */
export function UsageMeter({
  value,
  max,
  mark,
  tone,
  warnAt = 0.8,
  label,
  className,
}: {
  value: number
  max: number
  mark?: number
  tone?: Tone
  warnAt?: number
  /** "Requests this period". */
  label: string
  className?: string
}) {
  const share = max > 0 ? value / max : 0
  const width = Math.min(1, Math.max(0, share)) * 100
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      className={cn("bg-muted relative h-2 w-full rounded-full", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-y-0 left-0 rounded-full",
          TONE_FILL[tone ?? meterTone(share, warnAt)],
        )}
        style={{ width: `${String(width)}%` }}
      />
      {mark !== undefined && (
        <span
          aria-hidden="true"
          className="bg-muted-foreground/60 absolute -inset-y-[3px] w-0.5 -translate-x-1/2 rounded-full"
          style={{ left: `${String(Math.min(1, Math.max(0, mark)) * 100)}%` }}
        />
      )}
    </div>
  )
}
