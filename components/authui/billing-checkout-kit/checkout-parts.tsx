import type { ReactNode } from "react"

import { TagIcon, CheckIcon, CircleCheckIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

import { cn } from "@/lib/utils"

import type { Quote, TaxDisplay } from "./checkout-types"

// Copyright (c) 2026 AuthUI · shared file 69c6e879 · MIT License · https://authui.pro/license

/** Status colours (shadcn has no success or warning token): text, and a tinted badge. */
export const OK_TEXT = "text-emerald-700 dark:text-emerald-400"
export const OK_BADGE =
  "rounded-md bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400"
export const WARN_BADGE =
  "rounded-md bg-orange-500/12 text-orange-700 dark:bg-orange-400/12 dark:text-orange-400"

/** One line of a summary: a label (and a muted detail) left, the amount right. */
export function SummaryLine({
  label,
  value,
  muted = false,
  className,
}: {
  label: ReactNode
  value: ReactNode
  muted?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-4 text-sm",
        muted && "text-muted-foreground",
        className,
      )}
    >
      <span className="min-w-0">{label}</span>
      <span className="shrink-0 text-right tabular-nums">{value}</span>
    </div>
  )
}

/**
 * The lines of a quote: each line, the promo code with what it takes off, the subtotal and the tax
 * line (with `tax="line"`). `money` formats cents in the block's currency.
 */
export function QuoteLines({
  quote,
  tax,
  money,
  subtotal = true,
}: {
  quote: Quote
  tax: TaxDisplay
  money: (cents: number) => string
  subtotal?: boolean
}) {
  const taxLine = tax === "line" && quote.tax
  return (
    <div className="grid gap-2">
      {quote.lines.map((line) => (
        <SummaryLine
          key={line.id}
          label={
            <>
              {line.label}
              {line.detail && <span className="text-muted-foreground"> · {line.detail}</span>}
            </>
          }
          value={<span className={cn(line.amount < 0 && OK_TEXT)}>{money(line.amount)}</span>}
        />
      ))}
      {quote.discount && (
        <SummaryLine
          label={
            <span className="flex flex-wrap items-center gap-2">
              <TagIcon className="text-muted-foreground size-4" />
              <Badge variant="secondary" className={cn("font-mono", OK_BADGE)}>
                {quote.discount.code}
              </Badge>
              <span className="text-muted-foreground">{quote.discount.label}</span>
            </span>
          }
          value={<span className={OK_TEXT}>{money(-quote.discount.amount)}</span>}
        />
      )}
      {subtotal && (quote.discount || taxLine) && (
        <SummaryLine muted label="Subtotal" value={money(quote.subtotal)} />
      )}
      {taxLine && <SummaryLine muted label={taxLine.label} value={money(taxLine.amount)} />}
    </div>
  )
}

/** The total due, with "incl. $28.50 VAT" under it when tax is shown inclusive. */
export function DueLine({
  quote,
  tax,
  money,
  label = "Due today",
  className,
}: {
  quote: Quote
  tax: TaxDisplay
  money: (cents: number) => string
  label?: string
  className?: string
}) {
  return (
    <div className={cn("grid gap-0.5", className)}>
      <div className="flex items-baseline justify-between gap-4 font-semibold">
        <span>{label}</span>
        <span className="text-lg tabular-nums">{money(quote.total)}</span>
      </div>
      {tax === "inclusive" && quote.tax && (
        <span className="text-muted-foreground text-right text-xs tabular-nums">
          incl. {money(quote.tax.amount)} {quote.tax.label.split(" ")[0]}
        </span>
      )}
    </div>
  )
}

/** Skeleton lines in the shape of a quote, while your backend calculates it. */
export function QuoteSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="grid gap-3" aria-busy="true" aria-label="Calculating the total">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex justify-between gap-4">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t pt-3">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-5 w-20" />
      </div>
    </div>
  )
}

/** An icon in a 44px circle: what a block shows instead of a picture. */
export function IconCircle({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-muted text-foreground mx-auto grid size-11 place-items-center rounded-full border [&_svg]:size-5",
        className,
      )}
    >
      {children}
    </span>
  )
}

/** A step's mark: a filled circle with a check (done), a ring (current) or a muted ring. */
export function StepMark({
  state,
  step,
}: {
  state: "done" | "current" | "upcoming"
  step: number
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-6 flex-none place-items-center rounded-full text-xs font-semibold tabular-nums",
        state === "done" && "bg-primary text-primary-foreground [&_svg]:size-3.5",
        state === "current" && "ring-foreground ring-2 ring-inset",
        state === "upcoming" && "text-muted-foreground ring-border ring-1 ring-inset",
      )}
    >
      {state === "done" ? (
        <CheckIcon />
      ) : (
        step
      )}
    </span>
  )
}

/** A toast-shaped notice (the block renders it in place; it is not a toaster). */
export function Notice({
  title,
  children,
  action,
  className,
}: {
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      role="status"
      className={cn(
        "bg-card text-card-foreground flex w-full max-w-sm items-start gap-3 rounded-xl border p-4 text-sm shadow-lg",
        className,
      )}
    >
      <CircleCheckIcon className={cn("mt-0.5 size-4 flex-none", OK_TEXT)} />
      <div className="grid min-w-0 flex-1 gap-0.5">
        <span className="font-medium">{title}</span>
        {children && <span className="text-muted-foreground">{children}</span>}
      </div>
      {action}
    </div>
  )
}
