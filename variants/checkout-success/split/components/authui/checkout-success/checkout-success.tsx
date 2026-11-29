"use client"

import type { ReactNode } from "react"

import { UserPlusIcon, GlobeIcon, KeyRoundIcon, ShieldCheckIcon, DownloadIcon, ChevronRightIcon, CheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { OK_TEXT } from "../billing-checkout-kit/checkout-parts"
import { formatDate, formatMoney } from "../billing-kit/format"
import type { FirstStep } from "../billing-checkout-kit/success-types"
import type { SuccessPayment, SuccessPlan } from "../billing-checkout-kit/success-types"

// Copyright (c) 2026 AuthUI · checkout-success 1.0.0 · MIT License · https://authui.pro/license

export type { FirstStep, SuccessPayment, SuccessPlan } from "../billing-checkout-kit/success-types"

export interface CheckoutSuccessProps {
  /** The workspace that bought: "Example Labs". */
  workspace: string
  plan: SuccessPlan
  payment: SuccessPayment
  /** Where the receipt went. */
  email: string
  nextCharge?: { date: number; amount: number }
  /** Downloads the receipt PDF your backend serves. */
  onDownloadReceipt: () => void
  /** The main way on: "Go to Example App". */
  onContinue: () => void
  continueLabel?: string
  /** "Thanks, Jordan!" (none: "Thanks!"). */
  customerName?: string
  steps: readonly FirstStep[]
  currency?: string
  locale?: string
}

const RECEIPT_COLUMN = true
const TAX: string = "line"
const BILLED = { month: "monthly", year: "yearly" } as const

const STEP_ICONS: Record<FirstStep["icon"], ReactNode> = {
  invite: (
    <UserPlusIcon />
  ),
  domain: (
    <GlobeIcon />
  ),
  key: (
    <KeyRoundIcon />
  ),
  sso: (
    <ShieldCheckIcon />
  ),
}

const DOWNLOAD = (
  <DownloadIcon />
)

/**
 * After the payment:
 * thanks and first steps beside the receipt.
 */
export function CheckoutSuccess(props: CheckoutSuccessProps) {
  const { workspace, plan, payment } = props
  const money = (cents: number) =>
    formatMoney(cents, { currency: props.currency, locale: props.locale })
  const continueLabel = props.continueLabel ?? "Continue"
  const seats = plan.seats !== undefined ? ` · ${String(plan.seats)} seats` : ""
  /** Dates, the plan and the amount paid in words. */
  const w = {
    date: (seconds: number) => formatDate(seconds, props.locale),
    planLabel: `${plan.name} · ${BILLED[plan.interval]}${seats}`,
    paid: (
      <span className="tabular-nums">
        {money(payment.amount)}
        {TAX === "inclusive" && payment.tax && (
          <span className="text-muted-foreground ml-2 text-xs font-normal">
            incl. {money(payment.tax.amount)} {payment.tax.label.split(" ")[0]}
          </span>
        )}
      </span>
    ),
  }

  const stepsList = (
    <ul className="divide-y rounded-lg border">
      {props.steps.map((step) => (
        <li key={step.id}>
          <button
            type="button"
            onClick={step.onSelect}
            className="hover:bg-muted/50 flex w-full items-center gap-3 px-3 py-2.5 text-left"
          >
            <span className="bg-muted grid size-8 flex-none place-items-center rounded-md [&_svg]:size-4">
              {STEP_ICONS[step.icon]}
            </span>
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="text-sm font-medium">{step.title}</span>
              <span className="text-muted-foreground text-xs">{step.description}</span>
            </span>
            <ChevronRightIcon className="text-muted-foreground size-4" />
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    <section
      className={cn(
        "bg-card text-card-foreground grid w-full overflow-hidden rounded-xl border",
        RECEIPT_COLUMN ? "max-w-[45rem] md:grid-cols-[1fr_21rem]" : "max-w-[27.5rem]",
      )}
    >
      <div className="grid content-start gap-5 p-6 md:p-7">
        <span
          aria-hidden="true"
          className={cn(
            "grid size-11 place-items-center rounded-full bg-emerald-500/12 [&_svg]:size-5",
            OK_TEXT,
          )}
        >
          <CheckIcon />
        </span>
        <div className="grid gap-1.5">
          <h2 className="text-xl font-semibold">
            {props.customerName ? `Thanks, ${props.customerName}!` : "Thanks!"}
          </h2>
          <p className="text-muted-foreground text-sm">
            {plan.name} is active for {workspace}. Here&apos;s how to get the most out of it.
          </p>
        </div>
        {stepsList}
        <Button type="button" className="w-fit" onClick={props.onContinue}>
          {continueLabel}
        </Button>
      </div>
      <div className="bg-muted/50 grid content-start gap-4 border-t p-6 md:border-t-0 md:border-l md:p-7">
        <div className="grid gap-1">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-semibold">Receipt</h3>
            <span className="text-muted-foreground font-mono text-xs">{payment.invoiceNumber}</span>
          </div>
          <span className="text-muted-foreground text-sm">
            {w.date(payment.paidAt)}
            {payment.last4 && ` · paid with card •••• ${payment.last4}`}
          </span>
        </div>
        <div className="grid gap-2 border-t pt-4 text-sm">
          {(payment.lines ?? []).map((line) => (
            <div key={line.id} className="flex justify-between gap-4">
              <span>{line.label}</span>
              <span className="tabular-nums">{money(line.amount)}</span>
            </div>
          ))}
          {TAX === "line" && payment.tax && (
            <div className="text-muted-foreground flex justify-between gap-4">
              <span>{payment.tax.label}</span>
              <span className="tabular-nums">{money(payment.tax.amount)}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4 font-semibold">
            <span>Paid</span>
            <span className="text-base">{w.paid}</span>
          </div>
        </div>
        {props.nextCharge && (
          <div className="text-muted-foreground flex justify-between gap-4 border-t pt-4 text-sm">
            <span>Next charge</span>
            <span className="tabular-nums">
              {w.date(props.nextCharge.date)} · {money(props.nextCharge.amount)}
            </span>
          </div>
        )}
        <Button type="button" variant="outline" onClick={props.onDownloadReceipt}>
          {DOWNLOAD}
          Download PDF
        </Button>
      </div>
    </section>
  )
}
