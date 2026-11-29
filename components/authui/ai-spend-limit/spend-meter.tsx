import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file b301c2c2 · MIT License · https://authui.pro/license

/** A label under the meter at a share of the limit, in percent. */
export interface MeterLabel {
  at: number
  label: string
}

const TONES = {
  neutral: "",
  warn: "[&>[data-slot=progress-indicator]]:bg-amber-600 dark:[&>[data-slot=progress-indicator]]:bg-amber-500",
  bad: "[&>[data-slot=progress-indicator]]:bg-red-600 dark:[&>[data-slot=progress-indicator]]:bg-red-500",
}

/**
 * Spend against the limit: an 8px meter (shadcn/ui `Progress`) in the usage tone, ticks at the
 * alert thresholds and, optionally, amounts under them ($25 · $40 · $50).
 */
export function SpendMeter({
  percent,
  tone,
  ticks = [],
  labels = [],
  label,
  className,
  trackClassName,
}: {
  percent: number
  tone: keyof typeof TONES
  /** Tick positions in percent (below 100). */
  ticks?: readonly number[]
  labels?: readonly MeterLabel[]
  /** What the meter measures, for screen readers. */
  label: string
  className?: string
  trackClassName?: string
}) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="relative">
        <Progress
          value={Math.min(100, percent)}
          aria-label={label}
          className={cn("h-2", TONES[tone], trackClassName)}
        />
        {ticks
          .filter((tick) => tick > 0 && tick < 100)
          .map((tick) => (
            <span
              key={tick}
              aria-hidden="true"
              className="bg-foreground/45 absolute -top-0.5 h-3 w-px"
              style={{ left: `${String(tick)}%` }}
            />
          ))}
      </div>
      {labels.length > 0 && (
        <div aria-hidden="true" className="text-muted-foreground relative h-4 text-xs tabular-nums">
          {labels.map((item) => (
            <span
              key={item.at}
              className={cn(
                "absolute top-0 leading-4",
                item.at >= 100 ? "-translate-x-full" : "-translate-x-1/2",
              )}
              style={{ left: `${String(Math.min(100, item.at))}%` }}
            >
              {item.label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
