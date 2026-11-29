"use client"

import { useState } from "react"

import { CreditCardIcon, RefreshCwIcon, LockIcon, MailIcon, EyeIcon, InfoIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import { daysUntil, formatDate, formatDay, formatMoney } from "../billing-kit/format"
import type { LineItem, PaymentMethod } from "../billing-kit/types"
import { WorkspaceLimitedSceneArt } from "../illustrations/workspace-limited-scene-art"

// Copyright (c) 2026 AuthUI · workspace-limited 1.0.0 · MIT License · https://authui.pro/license

/** The invoice that wasn't paid. Money in cents, times Unix seconds. */
export interface FailedPayment {
  workspaceName: string
  /** "Team": what stops when access is limited. */
  planName: string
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

export interface WorkspaceLimitedProps {
  payment: FailedPayment
  /** Today (Unix seconds); default: the clock. */
  now?: number
  currency?: string
  locale?: string
  /** Opens your form to change the card (e.g. the payment-failed dialog). */
  onUpdatePaymentMethod?: () => void
  /** Charges the invoice again with the card on file. Resolve with an error to show it. */
  onRetry?: () => Promise<void | BillingError> | void
  /** False for members who can't pay: what happened and an "Ask <owner>" button. */
  canManage?: boolean
  /** Who can pay, e.g. "Jordan Doe". */
  ownerName?: string
  onAskOwner?: () => void
}

const LIMITED = true as boolean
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

/** The member's way out: ask the owner, and why the buttons are gone. */
function AskOwner({ ownerName, onAskOwner }: { ownerName: string; onAskOwner?: () => void }) {
  return (
    <div className="grid gap-2">
      <Button type="button" variant="outline" onClick={onAskOwner}>
        <MailIcon />
        Ask {ownerName}
      </Button>
      <p className="text-muted-foreground text-xs">
        Only owners and billing admins can change billing.
      </p>
    </div>
  )
}

const VIEW_ONLY = (
  <Badge variant="outline" className="rounded-md">
    <EyeIcon />
    View only
  </Badge>
)

/**
 * A full-screen notice for a payment that didn't go through: what failed and why, how much is
 * due, and when (or since when) the workspace is read-only.
 * Your backend retries and charges; nothing is deleted while the invoice is open.
 */
export function WorkspaceLimited(props: WorkspaceLimitedProps) {
  const { payment, currency, locale } = props
  const [now] = useState(() => props.now ?? Date.now() / 1000)
  const canManage = props.canManage ?? true
  const money = (cents: number) => formatMoney(cents, { currency, locale })
  const total = totalOf(payment)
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

  const daysLeft = daysUntil(payment.limitedAt, now)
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

  const owner = props.ownerName ?? "the owner"
  const retryDate =
    payment.retries.filter((time) => time > now).map((time) => formatDate(time, locale))[0] ?? null
  const card = (
    <section
      aria-labelledby="workspace-limited-title"
      className="bg-card text-card-foreground grid w-full max-w-[420px] gap-5 rounded-xl border p-8 text-center text-sm shadow-sm"
    >
      <div className="grid justify-items-center gap-2">
        {!canManage && <div className="mb-2">{VIEW_ONLY}</div>}
        {canManage && (
          <WorkspaceLimitedSceneArt className="mb-1 max-w-full max-sm:[&_svg]:w-[220px]" />
        )}
        {!canManage && (
          <span
            aria-hidden="true"
            className="bg-muted mb-2 grid size-11 place-items-center rounded-full border [&_svg]:size-5"
          >
            {ICON_LOCK}
          </span>
        )}
        <h2
          id="workspace-limited-title"
          className="text-xl font-semibold tracking-tight text-balance"
        >
          {LIMITED ? `${payment.workspaceName} is limited` : "Your payment didn't go through"}
        </h2>
        <p className="text-muted-foreground text-balance">
          {!canManage ? (
            `${LIMITED ? "Projects are read-only until" : "Access stays as it is until"} the ${formatDay(payment.declinedAt, locale)} invoice is paid. Ask ${owner} to update the payment method.`
          ) : LIMITED ? (
            <>
              Since {formatDate(payment.limitedAt, locale)} projects are read-only: we couldn&apos;t
              collect <span className="text-foreground font-medium">{money(total)}</span> for{" "}
              <span className="whitespace-nowrap">{payment.invoice.number}</span>. Nothing has been
              deleted.
            </>
          ) : (
            `The bank declined •••• ${payment.card.last4} on ${formatDate(payment.declinedAt, locale)}. Update your payment method and we'll retry right away.`
          )}
        </p>
      </div>
      {canManage && !LIMITED && (
        <dl className="divide-y rounded-lg border text-left">
          <div className="flex justify-between gap-4 px-3 py-2.5">
            <dt className="text-muted-foreground">Invoice</dt>
            <dd>{payment.invoice.number}</dd>
          </div>
          <div className="flex justify-between gap-4 px-3 py-2.5 font-medium">
            <dt>Amount due</dt>
            <dd className="tabular-nums">{money(total)}</dd>
          </div>
          <div className="flex justify-between gap-4 px-3 py-2.5">
            <dt className="text-muted-foreground">Card</dt>
            <dd className="text-right">
              •••• {payment.card.last4} · {reasonOf(payment.reason)}
            </dd>
          </div>
          {retryDate && (
            <div className="flex justify-between gap-4 px-3 py-2.5">
              <dt className="text-muted-foreground">Next retry</dt>
              <dd>{retryDate}</dd>
            </div>
          )}
        </dl>
      )}
      {!LIMITED && (
        <div className="grid gap-2 text-left">
          <div className="flex justify-between gap-3 text-[13px]">
            <span className="font-medium">
              {daysLeft} {daysLeft === 1 ? "day" : "days"} until access is limited
            </span>
            <span className="text-muted-foreground">{formatDate(payment.limitedAt, locale)}</span>
          </div>
          <div
            role="progressbar"
            aria-label="Time until access is limited"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(
              (Math.max(0, now - payment.declinedAt) / (payment.limitedAt - payment.declinedAt)) *
                100,
            )}
            className="bg-muted h-2 overflow-hidden rounded-full"
          >
            <div
              className="h-full rounded-full bg-red-600 dark:bg-red-500"
              style={{
                width: `${String(Math.max(7, Math.min(100, ((now - payment.declinedAt) / (payment.limitedAt - payment.declinedAt)) * 100)))}%`,
              }}
            />
          </div>
        </div>
      )}
      {actions}
      {!canManage && (
        <AskOwner ownerName={props.ownerName ?? "the owner"} onAskOwner={props.onAskOwner} />
      )}
      {success}
      {errorLine}
      {canManage &&
        (LIMITED ? (
          <p className="text-muted-foreground flex gap-2.5 rounded-lg border px-3 py-2.5 text-left text-[13px] [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:flex-none">
            <InfoIcon />
            Members can still sign in and export data while {payment.workspaceName} is limited.
          </p>
        ) : (
          <p className="text-muted-foreground text-xs text-balance">
            Pay by {formatDate(payment.limitedAt, locale)} to keep {payment.planName} features. Only
            owners and billing admins can pay. Nothing is deleted.
          </p>
        ))}
    </section>
  )
  return <div className="grid w-full place-items-center px-4 py-8">{card}</div>
}
