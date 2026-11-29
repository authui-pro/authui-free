"use client"

import { useState, type ReactNode } from "react"

import { CreditCardIcon, CheckIcon, InfoIcon, DownloadIcon, PiggyBankIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import { daysUntil, formatDate, formatDays, formatMoney } from "../billing-kit/format"
import { formatDay } from "../billing-kit/format"
import type { BillingInterval, LineItem, PaymentMethod } from "../billing-kit/types"

// Copyright (c) 2026 AuthUI · upcoming-invoice 1.0.0 · MIT License · https://authui.pro/license

/** Tax as your backend computed it, e.g. `{ label: "VAT 19% (DE)", amount: 2850 }`. */
export interface TaxLine {
  label: string
  amount: number
}

/** The next charge of the subscription. Money in cents, times in Unix seconds. */
export interface UpcomingCharge {
  /** When the charge is made. */
  date: number
  /** What is charged before tax: the plan, seats, usage so far. */
  lines: readonly LineItem[]
  /** Tax on the lines. */
  tax?: TaxLine
  /** Metered usage is still added when the period closes: totals read "+ usage". */
  usagePending?: boolean
}

/** A switch to yearly billing, as your backend prices it. */
export interface YearlyOffer {
  /** One year of the plan, before tax and with tax (the tile and the saving). */
  price: { subtotal: number; total: number }
  /** One month of the plan today, before tax and with tax (the saving is 12 of these minus a year). */
  monthlyPrice: { subtotal: number; total: number }
  /** The yearly charge: its lines before tax (a credit for unused time is a negative line) and tax; due today when the switch starts now. */
  lines: readonly LineItem[]
  tax?: TaxLine
  /** When the yearly term starts (today, or the next renewal) and when it renews. */
  startsAt: number
  renewsAt: number
}

export interface UpcomingInvoiceProps {
  /** "Team": the plan the charge is for. */
  planName: string
  workspaceName: string
  interval: BillingInterval
  charge: UpcomingCharge
  /** The card the charge goes to; null when there is none. */
  paymentMethod?: PaymentMethod | null
  /** Seats in use and paid for, to say that unused seats are billed. */
  seats?: { used: number; total: number }
  /** Today (Unix seconds); default: the clock. */
  now?: number
  currency?: string
  locale?: string
  onChangePaymentMethod?: () => void
  onPreviewPdf?: () => void
  onManagePlan?: () => void
  yearly: YearlyOffer
  /** Switches the subscription to yearly; resolve with an error to show it. */
  onSwitchToYearly: () => Promise<void | BillingError> | void
}

/** A switch starts at the next renewal: nothing is charged today. */
const SWITCH_NOW = false as boolean

const TAX = "inclusive" as "line" | "inclusive" | "none"
/** The tax shown (none when tax is hidden). */
const shownTax = (tax: TaxLine | undefined) => (TAX === "none" ? undefined : tax)

/** Lines before tax, the tax shown and the total. */
function sum(lines: readonly LineItem[], tax: TaxLine | undefined) {
  const subtotal = lines.reduce((total, line) => total + line.amount, 0)
  const shown = shownTax(tax)
  return { subtotal, tax: shown, total: subtotal + (shown?.amount ?? 0) }
}

const ICON_CARD = (
  <CreditCardIcon />
)

/** Money lines: label (bold) with a detail under it, amount on the right. */
function Lines({
  lines,
  money,
  children,
}: {
  lines: readonly LineItem[]
  money: (cents: number) => string
  children?: ReactNode
}) {
  return (
    <dl className="grid gap-2.5">
      {lines.map((line) => (
        <div key={line.id} className="flex items-baseline justify-between gap-4">
          <dt className="text-muted-foreground min-w-0">
            <span className="text-foreground font-medium">{line.label}</span>
            {line.detail && <span className="block text-[13px] leading-[18px]">{line.detail}</span>}
          </dt>
          <dd
            className={cn(
              "text-right whitespace-nowrap tabular-nums",
              line.amount < 0 && "text-emerald-700 dark:text-emerald-400",
            )}
          >
            {money(line.amount)}
          </dd>
        </div>
      ))}
      {children}
    </dl>
  )
}

/** A row under the lines: Subtotal, tax, or the total (`strong`) above a rule (`rule`). */
function SumRow({
  label,
  value,
  strong = false,
  rule = false,
}: {
  label: ReactNode
  value: ReactNode
  strong?: boolean
  rule?: boolean
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-4",
        rule && "border-t pt-2.5",
        strong && "font-semibold",
      )}
    >
      <dt className={strong ? "text-foreground" : "text-muted-foreground"}>{label}</dt>
      <dd className="text-right whitespace-nowrap tabular-nums">{value}</dd>
    </div>
  )
}

/** The card the charge goes to, as a chip: glyph, "Credit •••• 4242", expiry. */
function MethodChip({ method, action }: { method: PaymentMethod; action?: ReactNode }) {
  const expiry =
    method.expMonth && method.expYear
      ? `Expires ${String(method.expMonth).padStart(2, "0")}/${String(method.expYear % 100).padStart(2, "0")}`
      : null
  return (
    <div className="flex items-center gap-2.5 rounded-lg border px-3 py-2">
      <span className="bg-muted text-muted-foreground grid h-[22px] w-8 flex-none place-items-center rounded border [&_svg]:size-3.5">
        {ICON_CARD}
      </span>
      <span className="grid leading-[18px]">
        <span className="font-medium">
          {method.label} •••• {method.last4}
        </span>
        <span className="text-muted-foreground text-xs">
          {[expiry, method.isDefault && "Default"].filter(Boolean).join(" · ")}
        </span>
      </span>
      {action}
    </div>
  )
}

/**
 * What the workspace pays next and when, as a billing-settings card: the amount, the card it goes
 * to and the lines behind it. Nothing is charged here: your backend charges on the date.
 */
export function UpcomingInvoice(props: UpcomingInvoiceProps) {
  const canManage = true
  const { charge, paymentMethod, currency, locale } = props
  const [today] = useState(() => props.now ?? Date.now() / 1000)
  const money = (cents: number) => formatMoney(cents, { currency, locale })
  const totals = sum(charge.lines, charge.tax)
  const usage = charge.usagePending ? " + usage" : ""
  const headline = TAX === "line" ? totals.subtotal : totals.total
  const suffix = `${currency ?? "USD"}${TAX === "line" ? " + VAT" : ""}${usage}`
  const days = daysUntil(charge.date, today)
  return (
    <section
      aria-labelledby="upcoming-invoice-title"
      className="bg-card text-card-foreground w-full max-w-[640px] rounded-xl border text-sm shadow-sm"
    >
      <header className="flex items-start justify-between gap-4 p-6">
        <div className="grid min-w-0 gap-1.5">
          <h2 id="upcoming-invoice-title" className="text-base leading-none font-semibold">
            Upcoming invoice
          </h2>
          <p className="text-muted-foreground">
            {props.planName} plan · {props.interval === "year" ? "Yearly" : "Monthly"} ·{" "}
            {props.workspaceName}
          </p>
        </div>
        {canManage &&
          (paymentMethod ? (
            <Badge className="border-transparent bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
              <CheckIcon />
              Auto-pay on
            </Badge>
          ) : (
            <Badge className="border-transparent bg-orange-500/12 text-orange-700 dark:text-orange-400">
              No payment method
            </Badge>
          ))}
      </header>
      <div className="grid gap-4 px-6 pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid gap-0.5">
            <span className="text-muted-foreground text-[13px]">Next charge</span>
            <span className="text-3xl leading-9 font-semibold tracking-tight tabular-nums">
              {money(headline)}
              <small className="text-muted-foreground ml-1 text-sm font-normal tracking-normal">
                {suffix}
              </small>
            </span>
            <span className="text-muted-foreground">
              on{" "}
              <span className="text-foreground font-medium">{formatDate(charge.date, locale)}</span>
              {days > 0 && ` · in ${formatDays(days)}`}
            </span>
          </div>
          {paymentMethod && (
            <MethodChip
              method={paymentMethod}
              action={
                canManage &&
                props.onChangePaymentMethod && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="ml-1"
                    onClick={props.onChangePaymentMethod}
                  >
                    Change
                  </Button>
                )
              }
            />
          )}
        </div>
        <div className="border-t pt-4">
          <Lines lines={charge.lines} money={money}>
            {totals.tax && <SumRow rule label="Subtotal" value={money(totals.subtotal)} />}
            {totals.tax && <SumRow label={totals.tax.label} value={money(totals.tax.amount)} />}
            <SumRow
              strong
              rule
              label={`Total due ${formatDay(charge.date, locale)}`}
              value={`${money(totals.total)}${usage}`}
            />
          </Lines>
        </div>
        {props.seats && props.seats.used < props.seats.total && (
          <p className="text-muted-foreground flex gap-2 text-[13px] [&_svg]:mt-px [&_svg]:size-4 [&_svg]:flex-none">
            <InfoIcon />
            {props.seats.used} of {props.seats.total} seats in use. Unused seats are billed until
            you remove them.
          </p>
        )}
        <YearlyOfferStrip {...props} canManage={canManage} />
      </div>
      <footer className="flex flex-wrap items-center justify-end gap-2 border-t px-6 py-4">
        {props.onPreviewPdf && (
          <Button type="button" variant="outline" onClick={props.onPreviewPdf}>
            <DownloadIcon />
            Preview PDF
          </Button>
        )}
        {canManage && props.onManagePlan && (
          <Button type="button" onClick={props.onManagePlan}>
            Manage plan
          </Button>
        )}
      </footer>
    </section>
  )
}

/** Under the invoice: the saving on yearly billing and a switch, the invoice stays as it is. */
function YearlyOfferStrip(props: UpcomingInvoiceProps & { canManage: boolean }) {
  const { yearly, currency, locale, canManage } = props
  const money = (cents: number) => formatMoney(cents, { currency, locale })
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [switched, setSwitched] = useState(false)
  const net = TAX !== "inclusive"
  const monthly = net ? yearly.monthlyPrice.subtotal : yearly.monthlyPrice.total
  const perYear = net ? yearly.price.subtotal : yearly.price.total
  const saving = monthly * 12 - perYear
  const taxNote = TAX === "inclusive" ? " incl. VAT" : TAX === "line" ? " + VAT" : ""
  const dueToday = sum(yearly.lines, yearly.tax).total
  const now = SWITCH_NOW

  async function switchToYearly() {
    setPending(true)
    setError(null)
    try {
      const result = await props.onSwitchToYearly()
      if (result) setError(billingErrorMessage(result))
      else setSwitched(true)
    } catch {
      setError(billingErrorMessage({ code: "unknown" }))
    } finally {
      setPending(false)
    }
  }

  if (saving <= 0) return null
  return (
    <div className="bg-muted/50 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg px-4 py-3">
      <span
        aria-hidden="true"
        className="grid size-8 flex-none place-items-center rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 [&_svg]:size-4"
      >
        <PiggyBankIcon />
      </span>
      <div className="grid min-w-0 flex-1 basis-56 gap-0.5">
        <span className="font-medium">Save {money(saving)} a year with yearly billing</span>
        <span className="text-muted-foreground text-[13px]">
          {money(perYear)} / year{taxNote} instead of {money(monthly * 12)} ·{" "}
          {now
            ? `starts today, unused time credited, ${money(dueToday)} due today`
            : `starts ${formatDay(yearly.startsAt, locale)}, nothing charged today`}
        </span>
        {(error || switched) && (
          <span
            aria-live="polite"
            className={
              error
                ? "text-destructive text-[13px]"
                : "text-[13px] text-emerald-700 dark:text-emerald-400"
            }
          >
            {error ??
              `Switched to yearly from ${formatDay(yearly.startsAt, locale)}, renews ${formatDate(yearly.renewsAt, locale)}.`}
          </span>
        )}
      </div>
      {canManage && !switched && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending}
          className="max-sm:w-full"
          onClick={() => void switchToYearly()}
        >
          {pending ? "Switching…" : now ? `Switch and pay ${money(dueToday)}` : "Switch to yearly"}
        </Button>
      )}
    </div>
  )
}
