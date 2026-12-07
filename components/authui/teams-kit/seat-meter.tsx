import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { formatSeats, plural } from "./format"
import type { Seats } from "./types"

// Copyright (c) 2026 AuthUI · shared file 0996331c · MIT License · https://authui.pro/license

/** 80% and up is amber; members solid, pending invitations hatched. */
export const seatsWarn = ({ used, pending = 0, total }: Seats) =>
  total > 0 && (used + pending) / total >= 0.8

const HATCH = "bg-[repeating-linear-gradient(135deg,currentColor_0_2px,transparent_2px_5px)]"

function Bar({ seats, className }: { seats: Seats; className?: string }) {
  const { used, pending = 0, total } = seats
  const warn = seatsWarn(seats)
  const share = (n: number) => `${String(Math.min(100, total > 0 ? (n / total) * 100 : 0))}%`
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-muted ring-border relative block h-2 overflow-hidden rounded-full ring-1 ring-inset",
        className,
      )}
    >
      <span
        className={cn(
          "absolute inset-y-0 left-0 rounded-full",
          warn ? "bg-amber-500 dark:bg-amber-400" : "bg-foreground",
        )}
        style={{ width: share(used) }}
      />
      {pending > 0 && (
        <span
          className={cn(
            "absolute inset-y-0",
            HATCH,
            warn ? "text-amber-500 dark:text-amber-400" : "text-foreground/55",
          )}
          style={{ left: share(used), width: share(pending) }}
        />
      )}
    </span>
  )
}

/**
 * Seats of the plan: "14 of 15 seats used · 12 members · 2 pending invitations", a bar (members
 * solid, pending invitations hatched; amber from 80%) and a legend with what's free, "No seats
 * left" when full. `action` sits at the right of the heading (a "Manage seats" link). `line`
 * is the one-line footer form: a 64px bar and "14 of 15 seats used".
 */
export function SeatMeter({
  seats,
  action,
  line = false,
  className,
}: {
  seats: Seats
  action?: ReactNode
  line?: boolean
  className?: string
}) {
  const { used, pending = 0, total } = seats
  const taken = used + pending
  const free = Math.max(0, total - taken)
  const label = formatSeats(taken, total)
  if (line)
    return (
      <span
        className={cn(
          "text-muted-foreground inline-flex items-center gap-2 text-[13px] tabular-nums",
          className,
        )}
      >
        <Bar seats={seats} className="w-16 flex-none" />
        {label}
      </span>
    )
  const warn = seatsWarn(seats)
  return (
    <div className={cn("grid min-w-0 gap-2", className)}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
        <span className="font-medium tabular-nums">{label}</span>
        <span className="text-muted-foreground text-[13px] tabular-nums">
          {plural(used, "member")}
          {pending > 0 && ` · ${plural(pending, "pending invitation")}`}
        </span>
        {action && <span className="ml-auto text-[13px]">{action}</span>}
      </div>
      <div
        role="meter"
        aria-label="Seats used"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={taken}
        aria-valuetext={label}
      >
        <Bar seats={seats} />
      </div>
      <div className="text-muted-foreground flex flex-wrap gap-4 text-xs tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <span
            className={cn(
              "size-2 rounded-[2px]",
              warn ? "bg-amber-500 dark:bg-amber-400" : "bg-foreground",
            )}
          />
          Members {used}
        </span>
        {pending > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className={cn(
                "size-2 rounded-[2px] ring-1 ring-current ring-inset",
                HATCH,
                warn ? "text-amber-500 dark:text-amber-400" : "text-foreground",
              )}
            />
            Pending {pending}
          </span>
        )}
        <span className={cn(free === 0 && "font-medium text-amber-800 dark:text-amber-300")}>
          {free === 0 ? "No seats left" : `${String(free)} free`}
        </span>
      </div>
    </div>
  )
}
