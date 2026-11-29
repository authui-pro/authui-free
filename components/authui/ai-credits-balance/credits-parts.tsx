"use client"

import { Fragment, type ReactNode } from "react"

import { ClockIcon, ReceiptTextIcon, InfoIcon, CreditCardIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

import { formatCredits, formatUsd, packRate, type CreditPack } from "./credits"

// Copyright (c) 2026 AuthUI · shared file 571307bd · MIT License · https://authui.pro/license

/** A line of a summary box; `total` draws the rule above it and bolds it. */
export interface SummaryRow {
  label: ReactNode
  value: ReactNode
  /** A smaller, indented line (e.g. "Plan · bonus"). */
  sub?: boolean
  total?: boolean
}

/** Label/value lines on a muted box: balances, a breakdown, a receipt. */
export function SummaryBox({
  rows,
  className,
}: {
  rows: readonly SummaryRow[]
  className?: string
}) {
  return (
    <dl className={cn("bg-muted/50 m-0 grid gap-2 rounded-lg border p-4 text-sm", className)}>
      {rows.map((row, index) => (
        <Fragment key={index}>
          {row.total && <hr className="border-border m-0 border-t" />}
          <div
            className={cn(
              "flex items-baseline justify-between gap-4",
              row.sub && "text-muted-foreground pl-3 text-[13px]",
              row.total && "font-semibold",
            )}
          >
            <dt className={cn(!row.sub && !row.total && "text-muted-foreground")}>{row.label}</dt>
            <dd className="m-0 text-right tabular-nums">{row.value}</dd>
          </div>
        </Fragment>
      ))}
    </dl>
  )
}

/** A bordered note with a clock (expiry) or a receipt icon. */
export function CreditsNote({
  children,
  icon = "clock",
  className,
}: {
  children: ReactNode
  icon?: "clock" | "receipt" | "info"
  className?: string
}) {
  return (
    <p
      className={cn(
        "text-muted-foreground m-0 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[13px] [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0",
        className,
      )}
    >
      {icon === "clock" ? (
        <ClockIcon />
      ) : icon === "receipt" ? (
        <ReceiptTextIcon />
      ) : (
        <InfoIcon />
      )}
      <span>{children}</span>
    </p>
  )
}

/** The saved card on a bordered row, with an optional action on the right ("Change"). */
export function CardRow({ label, action }: { label: string; action?: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center gap-2.5 rounded-lg border py-1.5 pr-1.5 pl-3 text-sm [&>svg]:size-4 [&>svg]:shrink-0">
      <CreditCardIcon />
      <span className="min-w-0 flex-1">{label}</span>
      {action}
    </div>
  )
}

/** Packs as radio cards: credits and rate on the left, price on the right. */
export function PackRadioCards({
  packs,
  value,
  onValueChange,
  label,
  idPrefix,
}: {
  packs: readonly CreditPack[]
  value: string
  onValueChange: (packId: string) => void
  /** The group's accessible name ("Pack"). */
  label: string
  idPrefix: string
}) {
  return (
    <RadioGroup aria-label={label} value={value} onValueChange={onValueChange} className="gap-2">
      {packs.map((pack) => (
        <Label
          key={pack.id}
          htmlFor={`${idPrefix}-${pack.id}`}
          className="has-[[aria-checked=true]]:border-primary has-[[aria-checked=true]]:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-lg border p-4 font-normal"
        >
          <RadioGroupItem id={`${idPrefix}-${pack.id}`} value={pack.id} className="mt-0.5" />
          <span className="grid min-w-0 flex-1 gap-1">
            <span className="font-medium">{formatCredits(pack.credits)} credits</span>
            <span className="text-muted-foreground text-[13px]">{packRate(pack)}</span>
          </span>
          <span className="font-semibold tabular-nums">{formatUsd(pack.price)}</span>
        </Label>
      ))}
    </RadioGroup>
  )
}

/**
 * "N credits added": a picture, the new balance and where the receipt went, an optional breakdown
 * and expiry note, and Done.
 */
export function CreditsAdded({
  art,
  credits,
  price,
  total,
  email,
  breakdown,
  expiry,
  onDone,
  className,
}: {
  art: ReactNode
  credits: number
  price: number
  /** The balance after the purchase. */
  total: number
  /** Where the receipt went. */
  email?: string
  breakdown?: readonly SummaryRow[]
  expiry?: ReactNode
  onDone: () => void
  className?: string
}) {
  return (
    <div className={cn("grid gap-4 text-center", className)}>
      <div className="flex justify-center">{art}</div>
      <div className="grid gap-1.5">
        <h3 className="m-0 text-base font-semibold" aria-live="polite">
          {formatCredits(credits)} credits added
        </h3>
        <p className="text-muted-foreground m-0 text-sm text-balance">
          Your balance is now {formatCredits(total)} credits.
          {email ? ` The receipt for ${formatUsd(price)} went to ${email}.` : ""}
        </p>
      </div>
      {breakdown && <SummaryBox rows={breakdown} className="text-left" />}
      {expiry && <CreditsNote className="text-left">{expiry}</CreditsNote>}
      <div className="flex justify-center">
        <Button type="button" onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  )
}
