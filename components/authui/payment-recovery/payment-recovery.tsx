"use client"

import { useState } from "react"

import { CreditCardIcon, RefreshCwIcon, LockIcon, XIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import { daysUntil, formatDate, formatDay, formatMoney } from "../billing-kit/format"
import type { LineItem, PaymentMethod } from "../billing-kit/types"

// Copyright (c) 2026 AuthUI · payment-recovery 1.0.0 · MIT License · https://authui.pro/license

/** The invoice that wasn't paid. Money in cents, times Unix seconds. */
export interface FailedPayment {
  workspaceName: string
  invoice: {
    number: string
    /** Lines before tax: plan, seats, overage. */
    lines: readonly LineItem[]
    /** Tax, e.g. `{ label: "VAT 19% (DE)", amount: 3194 }`. */
    tax?: { label: string; amount: number }
  }
  /** The card that was declined, and why (your backend's code; the provider's text is never shown). */
  card: PaymentMethod
  reason: BillingError
  declinedAt: number
  /** The automatic retries, oldest first. */
  retries: readonly number[]
  /** When the workspace becomes read-only if nothing is paid. */
  limitedAt: number
}

export interface PaymentRecoveryProps {
  payment: FailedPayment
  /** Today (Unix seconds); default: the clock. */
  now?: number
  currency?: string
  locale?: string
  /** Opens your form to change the card (e.g. the payment-failed dialog). */
  onUpdatePaymentMethod?: () => void
  /** Charges the invoice again with the card on file. Resolve with an error to show it. */
  onRetry?: () => Promise<void | BillingError> | void
  onViewInvoice?: () => void
}

const LIMITED = false as boolean

const ICON_CARD = (
  <CreditCardIcon />
)

const ICON_RETRY = (
  <RefreshCwIcon />
)

const ICON_LOCK = (
  <LockIcon />
)

/** A short reason for the card row: "Insufficient funds". */
const REASONS: Partial<Record<BillingError["code"], string>> = {
  insufficient_funds: "Insufficient funds",
  card_declined: "Declined by the bank",
  expired_card: "Card expired",
  authentication_required: "Needs your confirmation",
}

const reasonOf = (error: BillingError) => error.message ?? REASONS[error.code] ?? "Declined"

/** The invoice total: its lines and tax. */
function totalOf(payment: FailedPayment) {
  const subtotal = payment.invoice.lines.reduce((sum, line) => sum + line.amount, 0)
  return subtotal + (payment.invoice.tax?.amount ?? 0)
}

/**
 * The retry timeline of a failed payment, from the decline to the date access is limited, beside
 * the amount due. Your backend retries and charges; nothing is deleted while the invoice is open.
 */
export function PaymentRecovery(props: PaymentRecoveryProps) {
  const { payment, currency, locale } = props
  const [now] = useState(() => props.now ?? Date.now() / 1000)
  const canManage = true
  const money = (cents: number) => formatMoney(cents, { currency, locale })
  const total = totalOf(payment)
  const tax = payment.invoice.tax
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paid, setPaid] = useState(false)

  async function run(work: () => Promise<void | BillingError> | void) {
    setPending(true)
    setError(null)
    try {
      const result = await work()
      if (result) setError(billingErrorMessage(result))
      else setPaid(true)
    } catch {
      setError(billingErrorMessage({ code: "unknown" }))
    } finally {
      setPending(false)
    }
  }

  const nextRetry = payment.retries.find((time) => time > now)
  const success = paid && (
    <p role="status" className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
      Paid. {payment.workspaceName} is back to normal.
    </p>
  )
  const errorLine = error && (
    <p role="alert" className="text-destructive text-[13px]">
      {error}
    </p>
  )
  const actions = canManage && !paid && (
    <div className="grid gap-2">
      {LIMITED ? (
        <>
          <Button
            type="button"
            disabled={pending}
            onClick={() => void run(() => props.onRetry?.())}
          >
            {pending ? "Paying…" : `Pay ${money(total)}`}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={props.onUpdatePaymentMethod}
          >
            Update payment method
          </Button>
        </>
      ) : (
        <>
          <Button type="button" disabled={pending} onClick={props.onUpdatePaymentMethod}>
            {ICON_CARD}
            Update payment method
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => void run(() => props.onRetry?.())}
          >
            {ICON_RETRY}
            {pending ? "Retrying…" : "Retry payment"}
          </Button>
        </>
      )}
    </div>
  )

  const steps = [
    {
      key: "declined",
      at: payment.declinedAt,
      title: "Charge declined",
      text: `•••• ${payment.card.last4} · ${reasonOf(payment.reason)}. Email sent to the owner and billing admins.`,
      kind: "declined" as const,
    },
    ...payment.retries.map((at, index) => {
      const last = index === payment.retries.length - 1
      const next = at === nextRetry
      return {
        key: `retry-${String(at)}`,
        at,
        title: next ? "Automatic retry" : last ? "Final retry" : "Retry",
        text:
          at <= now
            ? "Declined again."
            : next
              ? `Next attempt, in ${String(daysUntil(at, now))} ${daysUntil(at, now) === 1 ? "day" : "days"}.`
              : last
                ? "Last attempt before limits apply."
                : "Another attempt and a reminder.",
        kind: next ? ("next" as const) : at <= now ? ("past" as const) : ("later" as const),
      }
    }),
    {
      key: "limited",
      at: payment.limitedAt,
      title: "Workspace limited",
      text: "Projects become read-only. Nothing is deleted; paying unlocks them at once.",
      kind: "limited" as const,
    },
  ]
  return (
    <section
      aria-labelledby="payment-recovery-title"
      className="bg-card text-card-foreground w-full max-w-[720px] rounded-xl border text-sm shadow-sm"
    >
      <header className="flex items-start justify-between gap-4 p-6">
        <div className="grid min-w-0 gap-1.5">
          <h2 id="payment-recovery-title" className="text-base leading-none font-semibold">
            Payment recovery
          </h2>
          <p className="text-muted-foreground">
            What happens to the {formatDay(payment.declinedAt, locale)} invoice if the card keeps
            failing.
          </p>
        </div>
        <div className="flex flex-none items-center gap-2">
          <Badge className="rounded-md border-transparent bg-red-500/12 text-red-700 dark:text-red-300">
            {LIMITED ? "Limited" : "Past due"}
          </Badge>
        </div>
      </header>
      <div className="grid gap-6 px-6 pb-6 sm:grid-cols-[1fr_272px]">
        <ol className="grid gap-4 max-sm:order-2">
          {steps.map((step, index) => (
            <li key={step.key} className="relative flex gap-3">
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="bg-border absolute top-7 bottom-[-12px] left-3 w-px"
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "bg-card relative grid size-6 flex-none place-items-center rounded-full border [&_svg]:size-3.5",
                  step.kind === "declined" &&
                    "border-transparent bg-red-600 text-white dark:bg-red-500",
                  step.kind === "next" && "border-foreground border-2",
                  step.kind === "past" && "text-muted-foreground",
                  step.kind === "later" && "text-muted-foreground",
                  step.kind === "limited" && "text-red-700 dark:text-red-300",
                )}
              >
                {step.kind === "declined" ? (
                  <XIcon />
                ) : step.kind === "limited" ? (
                  ICON_LOCK
                ) : (
                  ICON_RETRY
                )}
              </span>
              <div className="grid gap-0.5">
                <span className="font-medium">
                  {step.title}{" "}
                  <span className="text-muted-foreground font-normal">
                    ·{" "}
                    {step.kind === "declined" || step.kind === "limited"
                      ? formatDate(step.at, locale)
                      : formatDay(step.at, locale)}
                  </span>
                </span>
                <span className="text-muted-foreground text-[13px]">{step.text}</span>
              </div>
            </li>
          ))}
        </ol>
        <div className="bg-muted/50 grid content-start gap-3 rounded-lg p-4">
          <span className="text-muted-foreground text-[13px]">
            Amount due · {payment.invoice.number}
          </span>
          <span className="text-2xl font-semibold tabular-nums">{money(total)}</span>
          <dl className="grid gap-2 text-[13px]">
            {payment.invoice.lines.map((line) => (
              <div key={line.id} className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{line.label}</dt>
                <dd className="tabular-nums">{money(line.amount)}</dd>
              </div>
            ))}
            {tax && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{tax.label}</dt>
                <dd className="tabular-nums">{money(tax.amount)}</dd>
              </div>
            )}
          </dl>
          {actions}
          {success}
          {errorLine}
          {props.onViewInvoice && (
            <Button type="button" variant="link" size="sm" onClick={props.onViewInvoice}>
              View invoice
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
