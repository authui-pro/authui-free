"use client"

import { DownloadIcon, CircleCheckIcon, ArrowRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { IconCircle } from "../billing-checkout-kit/checkout-parts"
import { OK_TEXT } from "../billing-checkout-kit/checkout-parts"
import { formatDate, formatMoney } from "../billing-kit/format"
import { SuccessConfirming } from "../billing-checkout-kit/success-confirming"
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
  /** "confirming" while your backend waits for the provider to activate the plan. */
  status: "confirming" | "paid"
  supportHref?: string
  /** Downloads the receipt PDF your backend serves. */
  onDownloadReceipt: () => void
  /** The main way on: "Go to Example App". */
  onContinue: () => void
  continueLabel?: string
  onViewBilling?: () => void
  currency?: string
  locale?: string
}

const TAX: string = "inclusive"
const BILLED = { month: "monthly", year: "yearly" } as const

const DOWNLOAD = (
  <DownloadIcon />
)

/**
 * After the payment:
 * a page with what was bought, the receipt and the next charge.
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

  const confirming = props.status === "confirming" && (
    <SuccessConfirming
      amount={money(payment.amount)}
      email={props.email}
      continueLabel={continueLabel}
      onContinue={props.onContinue}
      supportHref={props.supportHref}
      steps={[
        {
          title: "Payment approved",
          detail: [payment.last4 && `Card •••• ${payment.last4}`, w.date(payment.paidAt)]
            .filter(Boolean)
            .join(" · "),
        },
        {
          title: `Activating ${plan.name}`,
          detail: `${plan.seats ? `${String(plan.seats)} seats for ` : ""}${workspace}`,
        },
        { title: `Receipt ${payment.invoiceNumber}`, detail: `Sent when ${plan.name} is active` },
      ]}
    />
  )

  const receiptLink = (
    <span className="flex items-center gap-2">
      <span className="font-mono text-xs">{payment.invoiceNumber}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Download receipt ${payment.invoiceNumber}`}
        onClick={props.onDownloadReceipt}
      >
        {DOWNLOAD}
      </Button>
    </span>
  )

  return (
    <section className="bg-card text-card-foreground grid w-full max-w-[27.5rem] gap-5 rounded-xl border p-6">
      {confirming || (
        <>
          <div className="grid justify-items-center gap-2 text-center">
            <IconCircle className={OK_TEXT}>
              <CircleCheckIcon />
            </IconCircle>
            <h2 className="text-xl font-semibold">Payment successful</h2>
            <p className="text-muted-foreground text-sm text-balance">
              {workspace} is now on <span className="text-foreground font-medium">{plan.name}</span>
              . A receipt is on its way to {props.email}.
            </p>
          </div>
          <dl className="divide-y rounded-lg border text-sm">
            <div className="flex items-center justify-between gap-4 px-3 py-2.5">
              <dt className="text-muted-foreground">Plan</dt>
              <dd>{w.planLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-3 py-2.5">
              <dt className="text-muted-foreground">Paid today</dt>
              <dd>{w.paid}</dd>
            </div>
            {TAX === "line" && payment.tax && (
              <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                <dt className="text-muted-foreground">{payment.tax.label}</dt>
                <dd className="tabular-nums">{money(payment.tax.amount)}</dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-4 px-3 py-1.5">
              <dt className="text-muted-foreground">Receipt</dt>
              <dd>{receiptLink}</dd>
            </div>
            {props.nextCharge && (
              <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                <dt className="text-muted-foreground">Next charge</dt>
                <dd className="tabular-nums">
                  {w.date(props.nextCharge.date)} · {money(props.nextCharge.amount)}
                </dd>
              </div>
            )}
          </dl>
          <div className="grid gap-2">
            <Button type="button" className="w-full" onClick={props.onContinue}>
              {continueLabel}
              <ArrowRightIcon />
            </Button>
            {props.onViewBilling && (
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={props.onViewBilling}
              >
                View billing
              </Button>
            )}
          </div>
        </>
      )}
    </section>
  )

}
