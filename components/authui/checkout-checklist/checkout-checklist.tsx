"use client"

import { CircleCheckIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

import { cn } from "@/lib/utils"

import { Notice, OK_TEXT } from "../billing-checkout-kit/checkout-parts"
import type { FirstStep, SuccessPayment, SuccessPlan } from "../billing-checkout-kit/success-types"
import { formatDate, formatMoney } from "../billing-kit/format"

// Copyright (c) 2026 AuthUI · checkout-checklist 1.0.0 · MIT License · https://authui.pro/license

export type { FirstStep, SuccessPayment, SuccessPlan } from "../billing-checkout-kit/success-types"

export interface CheckoutChecklistProps {
  /** The workspace that bought: "Example Labs". */
  workspace: string
  plan: SuccessPlan
  payment: SuccessPayment
  /** The setup steps after buying; the paid plan is always the first, done. */
  steps: readonly FirstStep[]
  nextCharge?: { date: number; amount: number }
  /** Downloads the receipt PDF your backend serves. */
  onDownloadReceipt: () => void
  currency?: string
  locale?: string
}

const TAX: string = "none"

const DONE = (
  <CircleCheckIcon className={cn("size-5 flex-none", OK_TEXT)} />
)

/**
 * After the payment: a success toast, then a setup checklist with progress, the receipt and the
 * next charge.
 */
export function CheckoutChecklist(props: CheckoutChecklistProps) {
  const { workspace, plan, payment } = props
  const money = (cents: number) =>
    formatMoney(cents, { currency: props.currency, locale: props.locale })
  const date = (seconds: number) => formatDate(seconds, props.locale)

  const toastAction = (
    <Button type="button" variant="ghost" size="sm" onClick={props.onDownloadReceipt}>
      Receipt
    </Button>
  )
  const done = props.steps.filter((step) => step.done).length + 1
  const total = props.steps.length + 1
  return (
    <div className="grid w-full max-w-[35rem] justify-items-center gap-4">
      <Notice title="Payment successful" action={toastAction}>
        {workspace} is on {plan.name} · {money(payment.amount)} paid
        {TAX === "inclusive" && payment.tax && ` (incl. ${money(payment.tax.amount)} VAT)`}
      </Notice>
      <section className="bg-card text-card-foreground grid w-full gap-4 rounded-xl border p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="grid gap-1">
            <h2 className="text-lg font-semibold">Get started with {plan.name}</h2>
            <p className="text-muted-foreground text-sm">
              {done} of {total} done.
            </p>
          </div>
          <Badge variant="secondary" className="rounded-md">
            {plan.name}
          </Badge>
        </div>
        <Progress value={(done / total) * 100} aria-label="Setup progress" />
        <ul className="divide-y rounded-lg border">
          <li className="flex items-center gap-3 px-3 py-2.5">
            {DONE}
            <span className="grid gap-0.5 text-sm">
              <span className="text-muted-foreground line-through">Upgrade to {plan.name}</span>
              <span className="text-muted-foreground text-xs">Paid {date(payment.paidAt)}</span>
            </span>
          </li>
          {props.steps.map((step) => (
            <li key={step.id} className="flex items-center gap-3 px-3 py-2.5">
              {step.done ? (
                DONE
              ) : (
                <span aria-hidden="true" className="size-5 flex-none rounded-full border-2" />
              )}
              <span className="grid min-w-0 flex-1 gap-0.5 text-sm">
                <span
                  className={cn("font-medium", step.done && "text-muted-foreground line-through")}
                >
                  {step.title}
                </span>
                <span className="text-muted-foreground text-xs">{step.description}</span>
              </span>
              {!step.done && (
                <Button type="button" variant="outline" size="sm" onClick={step.onSelect}>
                  {step.action}
                </Button>
              )}
            </li>
          ))}
        </ul>
        <div className="text-muted-foreground flex flex-wrap justify-between gap-2 border-t pt-3 text-xs">
          <span>
            Receipt <span className="font-mono">{payment.invoiceNumber}</span>
          </span>
          {props.nextCharge && (
            <span className="tabular-nums">
              Next charge {date(props.nextCharge.date)} · {money(props.nextCharge.amount)}
            </span>
          )}
        </div>
      </section>
    </div>
  )
}
