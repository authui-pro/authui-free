"use client"

import type { ReactNode } from "react"

import { InfoIcon, CheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { formatCredits, formatUsd, type PlanCompareRow, type QuotaPack } from "./quota"

// Copyright (c) 2026 AuthUI · shared file d0870db0 · MIT License · https://authui.pro/license

/** A full meter: red at the limit, the theme's primary below it. */
export function LimitMeter({
  used,
  limit,
  label,
  className,
}: {
  used: number
  limit: number
  /** The meter's accessible name ("Daily credits used"). */
  label: string
  className?: string
}) {
  return (
    <Progress
      value={Math.min(100, (used / limit) * 100)}
      aria-label={label}
      className={cn(
        "h-2",
        used >= limit &&
          "[&>[data-slot=progress-indicator]]:bg-red-600 dark:[&>[data-slot=progress-indicator]]:bg-red-500",
        className,
      )}
    />
  )
}

/** The daily credits card: a meter, when new credits come and what a message costs. */
export function DailyCredits({
  used,
  limit,
  resetLabel,
  rates,
}: {
  used: number
  limit: number
  /** "new credits at 00:00 UTC, in 13 h 15 m". */
  resetLabel: string
  /** "Atlas Mini 1 credit per message · Atlas 4 credits per message". */
  rates?: string
}) {
  return (
    <div className="grid gap-3 text-sm">
      <p className="m-0 font-semibold">Daily credits</p>
      <LimitMeter used={used} limit={limit} label="Daily credits used" />
      <p className="text-muted-foreground m-0 text-[13px]">
        {formatCredits(used)} of {formatCredits(limit)} used · {resetLabel}
      </p>
      {rates && <p className="text-muted-foreground m-0 text-[13px]">{rates}</p>}
    </div>
  )
}

/** Current plan vs the next one; the next plan's column is highlighted. */
export function PlanCompare({
  current,
  next,
  rows,
}: {
  current: string
  next: string
  rows: readonly PlanCompareRow[]
}) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <table className="w-full table-fixed border-collapse text-[13px]">
        <thead className="bg-muted/50">
          <tr>
            <th scope="col" className="w-[36%] px-3 py-2 text-left font-normal">
              <span className="sr-only">Feature</span>
            </th>
            <th scope="col" className="text-muted-foreground px-3 py-2 text-left font-medium">
              {current}
            </th>
            <th scope="col" className="bg-muted px-3 py-2 text-left font-semibold">
              {next}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t">
              <th scope="row" className="px-3 py-2 text-left align-top font-normal">
                {row.label}
              </th>
              <td className="px-3 py-2 align-top">{row.current}</td>
              <td className="bg-muted/50 px-3 py-2 align-top">{row.next}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** "Buy 1,000 credits": the balance now and after, the card, an expiry note, Pay. */
export function BuyPackDialog({
  open,
  onOpenChange,
  pack,
  description,
  creditsNow = 0,
  card,
  onPay,
  onPaid,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  pack: QuotaPack
  description: string
  creditsNow?: number
  /** The saved card, as you show it ("Visa •••• 4242"). */
  card?: string
  /** Charges the card. Return an `AiError` (or throw) to keep the dialog open. */
  onPay: () => AiResult
  onPaid: () => void
}) {
  const pay = useAiAction()
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) pay.setError(null)
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Buy {formatCredits(pack.credits)} credits</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <dl className="bg-muted/50 m-0 grid gap-2 rounded-lg border p-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Credits now</dt>
            <dd className="m-0 tabular-nums">{formatCredits(creditsNow)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Pack</dt>
            <dd className="m-0 tabular-nums">+{formatCredits(pack.credits)}</dd>
          </div>
          <hr className="border-border m-0 border-t" />
          <div className="flex justify-between gap-4 font-semibold">
            <dt>After purchase</dt>
            <dd className="m-0 tabular-nums">{formatCredits(creditsNow + pack.credits)} credits</dd>
          </div>
          {card && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Pay with</dt>
              <dd className="m-0">{card}</dd>
            </div>
          )}
        </dl>
        <p className="text-muted-foreground m-0 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[13px] [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
          <InfoIcon />
          Purchased credits expire 12 months after purchase.
        </p>
        <ErrorText error={pay.error} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={pay.pending}
            onClick={() => {
              void pay.run(onPay).then((ok) => {
                if (ok) onPaid()
              })
            }}
          >
            Pay {formatUsd(pack.price)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** "Upgrade Example Inc. to Pro?": a picture, what the plan adds, Not now / Upgrade. */
export function UpgradeDialog({
  open,
  onOpenChange,
  art,
  title,
  description,
  perks,
  confirmLabel,
  onConfirm,
  onUpgraded,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  art: ReactNode
  title: string
  description: string
  perks: readonly string[]
  confirmLabel: string
  /** Upgrades the workspace. Return an `AiError` (or throw) to keep the dialog open. */
  onConfirm: () => AiResult
  onUpgraded: () => void
}) {
  const upgrade = useAiAction()
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) upgrade.setError(null)
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-md">
        <div className="flex justify-center">{art}</div>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <ul className="m-0 grid list-none gap-2 p-0 text-sm">
          {perks.map((perk) => (
            <li
              key={perk}
              className="flex items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-emerald-700 dark:[&_svg]:text-emerald-400"
            >
              <CheckIcon />
              {perk}
            </li>
          ))}
        </ul>
        <ErrorText error={upgrade.error} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Not now
          </Button>
          <Button
            type="button"
            disabled={upgrade.pending}
            onClick={() => {
              void upgrade.run(onConfirm).then((ok) => {
                if (ok) onUpgraded()
              })
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** A result in a dialog: a picture, what happened, one button back ("Back to chat"). */
export function ResultDialog({
  open,
  onOpenChange,
  art,
  title,
  description,
  children,
  actionLabel,
  onAction,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  art: ReactNode
  title: string
  description: string
  children?: ReactNode
  actionLabel: string
  onAction: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <div className="flex justify-center">{art}</div>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
        <DialogFooter>
          <Button type="button" onClick={onAction}>
            {actionLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
