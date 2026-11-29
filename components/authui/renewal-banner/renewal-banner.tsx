"use client"

import { useState } from "react"

import { XIcon, ChevronDownIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { formatDate, formatMoney } from "../billing-kit/format"
import type { LineItem, PaymentMethod } from "../billing-kit/types"
import { RenewalReceiptTonalArt } from "../illustrations/renewal-receipt-tonal-art"

// Copyright (c) 2026 AuthUI · renewal-banner 1.0.0 · MIT License · https://authui.pro/license

/** Tax as your backend computed it, e.g. `{ label: "VAT 19% (DE)", amount: 2850 }`. */
export interface TaxLine {
  label: string
  amount: number
}

/** The renewal charge of the subscription. Money in cents, times in Unix seconds. */
export interface RenewalCharge {
  /** When the charge is made. */
  date: number
  /** What is charged before tax: the plan, seats, usage so far. */
  lines: readonly LineItem[]
  /** Tax on the lines. */
  tax?: TaxLine
  /** Metered usage is still added when the period closes. */
  usagePending?: boolean
}

export interface RenewalBannerProps {
  /** "Team": the plan that renews. */
  planName: string
  charge: RenewalCharge
  /** The card the charge goes to; null when there is none. */
  paymentMethod?: PaymentMethod | null
  currency?: string
  locale?: string
  onChangePaymentMethod?: () => void
  /** The banner was closed (keep it closed until the next reminder). */
  onDismiss?: () => void
}

const TAX = "line" as "line" | "none"
/** Lines before tax, the tax shown (none when tax is hidden) and the total. */
function sum(lines: readonly LineItem[], tax: TaxLine | undefined) {
  const subtotal = lines.reduce((total, line) => total + line.amount, 0)
  const shown = TAX === "none" ? undefined : tax
  return { subtotal, tax: shown, total: subtotal + (shown?.amount ?? 0) }
}

/**
 * A banner over the page before the renewal: when the plan renews, what is charged and to which
 * card, with the plan + tax = total breakdown under it. Nothing is charged here: your backend
 * charges on the date.
 */
export function RenewalBanner(props: RenewalBannerProps) {
  const { charge, paymentMethod, currency, locale } = props
  const canManage = true
  const money = (cents: number) => formatMoney(cents, { currency, locale })
  const totals = sum(charge.lines, charge.tax)
  const [open, setOpen] = useState(true)
  const terms = [
    ...charge.lines
      .filter((line) => line.amount !== 0)
      .map((line) => ({ id: line.id, value: line.amount, label: line.label })),
    ...(totals.tax ? [{ id: "tax", value: totals.tax.amount, label: totals.tax.label }] : []),
  ]
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null
  return (
    <section
      aria-labelledby="renewal-banner-title"
      className="bg-card text-card-foreground relative grid w-full max-w-[720px] gap-4 rounded-xl border px-6 py-5 text-sm shadow-sm"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Dismiss"
        className="text-muted-foreground absolute top-3 right-3"
        onClick={() => {
          setDismissed(true)
          props.onDismiss?.()
        }}
      >
        <XIcon />
      </Button>
      <div className="flex items-center gap-5">
        <RenewalReceiptTonalArt className="hidden flex-none sm:grid [&_svg]:h-24 [&_svg]:w-[120px]" />
        <div className="grid min-w-0 flex-1 gap-1 pr-6">
          <h2 id="renewal-banner-title" className="text-base leading-6 font-semibold">
            Your {props.planName} plan renews on {formatDate(charge.date, locale)}
          </h2>
          <p className="text-muted-foreground">
            We&apos;ll charge{" "}
            <span className="text-foreground font-medium">{money(totals.total)}</span>
            {charge.usagePending && " plus any usage overage"}
            {paymentMethod
              ? ` to •••• ${paymentMethod.last4}. Nothing to do if that looks right.`
              : ". Add a payment method before then."}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <ChevronDownIcon className={cn("transition-transform", open && "rotate-180")} />
              {open ? "Hide breakdown" : "Show breakdown"}
            </Button>
            {canManage && props.onChangePaymentMethod && (
              <Button type="button" variant="ghost" size="sm" onClick={props.onChangePaymentMethod}>
                {paymentMethod ? "Update payment method" : "Add payment method"}
              </Button>
            )}
          </div>
        </div>
      </div>
      {open && (
        <div className="bg-muted/50 flex flex-col gap-3 rounded-lg px-4 py-3.5 sm:flex-row sm:items-center">
          {terms.map((term, index) => (
            <div key={term.id} className="contents">
              {index > 0 && (
                <span aria-hidden="true" className="text-muted-foreground text-lg max-sm:hidden">
                  +
                </span>
              )}
              <div className="flex justify-between gap-0.5 sm:grid sm:flex-1">
                <span className="text-lg font-semibold tabular-nums max-sm:order-2 max-sm:text-sm max-sm:font-medium sm:order-none">
                  {money(term.value)}
                </span>
                <span className="text-muted-foreground text-[13px]">{term.label}</span>
              </div>
            </div>
          ))}
          <span aria-hidden="true" className="text-muted-foreground text-lg max-sm:hidden">
            =
          </span>
          <div className="flex justify-between gap-0.5 max-sm:border-t max-sm:pt-3 sm:grid sm:flex-1">
            <span className="text-lg font-semibold tabular-nums max-sm:order-2 max-sm:text-sm">
              {money(totals.total)}
            </span>
            <span className="text-muted-foreground text-[13px]">
              Due {formatDate(charge.date, locale)}
            </span>
          </div>
        </div>
      )}
    </section>
  )
}
