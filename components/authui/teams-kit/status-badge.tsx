import type { ReactNode } from "react"

import { ClockIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 3e26398c · MIT License · https://authui.pro/license

/**
 * One status family for every Teams block: on = green (active, verified, accepted), warn = amber
 * (suspended, waiting, pending domain), info = blue (pending invitation), off = grey (expired,
 * revoked, archived, turned off), fail = red (failed, sync error). Dots ≥ 3:1 on the card, red
 * text AA in both themes.
 */
export type StatusTone = "on" | "warn" | "info" | "off" | "fail"

const DOT: Record<StatusTone, string> = {
  on: "bg-emerald-600 dark:bg-emerald-400",
  warn: "bg-amber-500 dark:bg-amber-400",
  info: "bg-blue-600 dark:bg-blue-400",
  off: "bg-transparent ring-1 ring-muted-foreground ring-inset",
  fail: "bg-red-600 dark:bg-red-400",
}

/** The statuses blocks show, each with its tone and words. */
export const STATUSES = {
  active: { tone: "on", label: "Active" },
  suspended: { tone: "warn", label: "Suspended" },
  pending: { tone: "info", label: "Pending" },
  accepted: { tone: "on", label: "Accepted" },
  declined: { tone: "off", label: "Declined" },
  expired: { tone: "off", label: "Expired" },
  revoked: { tone: "off", label: "Revoked" },
  verified: { tone: "on", label: "Verified" },
  unverified: { tone: "warn", label: "Pending" },
  failed: { tone: "fail", label: "Failed" },
  waiting: { tone: "warn", label: "Waiting" },
  approved: { tone: "on", label: "Approved" },
  on: { tone: "on", label: "On" },
  off: { tone: "off", label: "Off" },
  archived: { tone: "off", label: "Archived" },
  draft: { tone: "warn", label: "Draft" },
  error: { tone: "fail", label: "Error" },
} as const satisfies Record<string, { tone: StatusTone; label: string }>

export type KnownStatus = keyof typeof STATUSES

/**
 * A status pill: a coloured dot and the words (outline `Badge`). Give a known `status` ("active",
 * "verified"…) or a `tone` with your own `children` ("Pending · until Dec 6"). `bare` drops the
 * outline (inside dense rows).
 */
export function StatusBadge({
  status,
  tone,
  children,
  bare = false,
  className,
}: {
  status?: KnownStatus
  tone?: StatusTone
  children?: ReactNode
  bare?: boolean
  className?: string
}) {
  const meta = status ? STATUSES[status] : undefined
  const shown: StatusTone = tone ?? meta?.tone ?? "off"
  return (
    <Badge
      variant="outline"
      className={cn(
        "flex-none gap-1.5 font-medium",
        shown === "off" ? "text-muted-foreground" : "text-foreground",
        shown === "fail" &&
          "border-red-600/35 text-red-700 dark:border-red-400/40 dark:text-red-400",
        bare && "h-auto border-transparent px-0",
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-2 flex-none rounded-full", DOT[shown])} />
      {children ?? meta?.label}
    </Badge>
  )
}

/**
 * When a guest's access ends: "Until Dec 31" with a clock; `soon` (under 14 days) turns it amber.
 */
export function UntilBadge({
  children,
  soon = false,
  className,
}: {
  children: ReactNode
  soon?: boolean
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "flex-none gap-1 font-medium tabular-nums",
        soon
          ? "border-amber-600/40 text-amber-800 dark:border-amber-400/40 dark:text-amber-300"
          : "text-foreground",
        className,
      )}
    >
      <ClockIcon className={cn(!soon && "text-muted-foreground")} />
      {children}
    </Badge>
  )
}
