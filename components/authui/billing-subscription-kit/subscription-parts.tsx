import type { ReactNode } from "react"

import { CircleAlertIcon, LoaderCircleIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

import { cn } from "@/lib/utils"

import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import { formatMoney, type MoneyFormat } from "../billing-kit/format"
import type { LineItem } from "../billing-kit/types"

// Copyright (c) 2026 AuthUI · shared file a458b299 · MIT License · https://authui.pro/license

/**
 * How tax shows: a "VAT 19% (DE)" line and "+ VAT" after prices, prices that already include it
 * ("incl. VAT"; your backend sends gross amounts), or no tax text at all.
 */
export type TaxMode = "line" | "inclusive" | "none"

/** A price your backend worked out: its lines, the tax on them and what is charged. Cents. */
export interface Quote {
  lines: readonly LineItem[]
  /** The tax and its label, e.g. "VAT 19% (DE)". */
  tax?: { label: string; amount: number }
  /** What is charged, tax included. */
  total: number
}

/** What follows a net price: " + VAT", " incl. VAT" or nothing. */
export function taxSuffix(tax: TaxMode): string {
  if (tax === "line") return " + VAT"
  if (tax === "inclusive") return " incl. VAT"
  return ""
}

/** Is this an error your backend returned (rather than a plain result)? */
export function isBillingError(value: unknown): value is BillingError {
  return typeof value === "object" && value !== null && "code" in value
}

/**
 * Runs an action that resolves to nothing or a `BillingError`, or throws: the error to show, or
 * null when it went through.
 */
export async function attempt(action: () => unknown): Promise<BillingError | null> {
  try {
    const result: unknown = await action()
    return isBillingError(result) ? result : null
  } catch (error) {
    return isBillingError(error) ? error : { code: "unknown" }
  }
}

/** The price breakdown: lines, subtotal and tax (with `tax="line"`), then the total in bold. */
export function Summary({
  quote,
  tax,
  total = "Due today",
  money,
  className,
}: {
  quote: Quote
  tax: TaxMode
  total?: string
  money?: MoneyFormat
  className?: string
}) {
  const subtotal = quote.lines.reduce((sum, line) => sum + line.amount, 0)
  const rows: { label: ReactNode; amount: number; key: string }[] = quote.lines.map((line) => ({
    key: line.id,
    label: line.detail ? `${line.label} · ${line.detail}` : line.label,
    amount: line.amount,
  }))
  if (tax === "line" && quote.tax) {
    if (quote.lines.length > 1) rows.push({ key: "subtotal", label: "Subtotal", amount: subtotal })
    rows.push({ key: "tax", label: quote.tax.label, amount: quote.tax.amount })
  }
  return (
    <dl className={cn("grid gap-2 text-sm", className)}>
      {rows.map((row) => (
        <div key={row.key} className="flex justify-between gap-4">
          <dt className="text-muted-foreground min-w-0">{row.label}</dt>
          <dd
            className={cn(
              "text-right whitespace-nowrap tabular-nums",
              row.amount < 0 && "text-emerald-700 dark:text-emerald-400",
            )}
          >
            {formatMoney(row.amount, money)}
          </dd>
        </div>
      ))}
      <div className="mt-0.5 flex justify-between gap-4 border-t pt-2.5 font-semibold">
        <dt>{total}</dt>
        <dd className="text-right whitespace-nowrap tabular-nums">
          {formatMoney(quote.total, money)}
          {tax === "inclusive" && (
            <span className="text-muted-foreground font-normal"> incl. VAT</span>
          )}
        </dd>
      </div>
    </dl>
  )
}

/**
 * An inner well for a summary, facts or a side note: muted, no border, no shadow, on whatever
 * surface it sits (card, dialog, sheet).
 */
export function Well({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("bg-muted/50 rounded-lg px-4 py-3.5", className)}>{children}</div>
}

/** An Alert in the warning tone (members losing access, a limit ahead), light and dark. */
export const WARN_ALERT =
  "border-orange-500/35 bg-orange-500/6 dark:bg-orange-500/10 [&>svg]:text-orange-600 dark:[&>svg]:text-orange-400"

/** A label and its value on one line ("Renews · Dec 27, 2026"). */
export function Fact({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right tabular-nums">{children}</dd>
    </div>
  )
}

/** A meter with its label and numbers above it ("API · 82,400 / 100,000"). */
export function Meter({
  label,
  detail,
  value,
  max,
  className,
}: {
  label: ReactNode
  detail: ReactNode
  value: number
  max: number
  className?: string
}) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className={cn("grid gap-2", className)}>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground tabular-nums">{detail}</span>
      </div>
      <Progress value={percent} aria-label={typeof label === "string" ? label : undefined} />
    </div>
  )
}

const TONES = {
  plain: "bg-secondary text-secondary-foreground",
  ok: "bg-emerald-500/14 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400",
  warn: "bg-orange-500/14 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400",
  danger: "bg-red-500/12 text-red-700 dark:bg-red-500/20 dark:text-red-400",
} as const

/** A 12px badge: the plan's name or "Current" (`plain`), a status (`ok`, `warn`, `danger`). */
export function StatusBadge({
  tone = "plain",
  className,
  children,
}: {
  tone?: keyof typeof TONES
  className?: string
  children: ReactNode
}) {
  return (
    <Badge
      variant="secondary"
      className={cn("rounded-md border-transparent px-2 font-medium", TONES[tone], className)}
    >
      {children}
    </Badge>
  )
}

/** The badge a member sees in the header: the values are shown, nothing can be changed. */
export function ViewOnlyBadge() {
  return (
    <Badge variant="outline" className="rounded-md px-2 font-medium">
      View only
    </Badge>
  )
}

/** Instead of billing actions, for members: one button to ask the owner and why. */
export function AskOwner({
  owner,
  onAsk,
  className,
}: {
  owner: string
  onAsk?: () => void
  className?: string
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-2", className)}>
      <p className="text-muted-foreground text-sm">
        Only owners and billing admins can change billing.
      </p>
      <Button variant="outline" className="ml-auto" onClick={onAsk}>
        Ask {owner}
      </Button>
    </div>
  )
}

/** A 44px circle around a 20px icon: stands in for a picture when pictures are off. */
export function IconCircle({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-muted text-foreground mx-auto grid size-11 flex-none place-items-center rounded-full border [&_svg]:size-5",
        className,
      )}
    >
      {children}
    </span>
  )
}

/** A failed action's sentence, announced as it appears. */
export function ErrorNote({ error, className }: { error: BillingError; className?: string }) {
  return (
    <p
      role="alert"
      className={cn(
        "bg-destructive/10 text-destructive flex items-start gap-2 rounded-md px-3 py-2 text-sm",
        className,
      )}
    >
      <CircleAlertIcon className="mt-0.5 size-4 flex-none" />
      <span>{billingErrorMessage(error)}</span>
    </p>
  )
}

/** A spinning icon for a pending button. */
export function Spinner() {
  return (
    <LoaderCircleIcon className="animate-spin" />
  )
}
