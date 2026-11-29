"use client"

import type { ReactNode } from "react"

import { CheckIcon, CreditCardIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import { formatDate, formatMoney } from "../billing-kit/format"
import type { PaymentMethod, Plan, Subscription } from "../billing-kit/types"
import { AskOwner, ViewOnlyBadge } from "../billing-subscription-kit/subscription-parts"
import { Meter } from "../billing-subscription-kit/subscription-parts"
import type { Quote } from "../billing-subscription-kit/subscription-parts"
import { taxSuffix } from "../billing-subscription-kit/subscription-parts"
import { StatusBadge, type TaxMode } from "../billing-subscription-kit/subscription-parts"

// Copyright (c) 2026 AuthUI · plan-overview 1.0.0 · MIT License · https://authui.pro/license
export interface PlanOverviewProps {
  /** The workspace the plan belongs to, e.g. "Example Inc.". */
  workspace: string
  /** The plan it is on (name, price, features). */
  plan: Plan
  /** The subscription: interval, seats, status and when the period ends. */
  subscription: Subscription
  /** The card it pays with; none hides the line. */
  paymentMethod?: PaymentMethod | null
  /** Seats taken by members (with `subscription.seats` bought; plans priced per seat). */
  seatsUsed?: number
  /** The next invoice as your backend previews it, and its date (Unix seconds). */
  nextInvoice?: (Quote & { date: number }) | null
  /** Where invoices are sent, shown in the footer. */
  billingEmail?: string
  /** False for members: values only, no billing actions (default true). */
  canManage?: boolean
  /** Who members should ask, e.g. "Jordan Doe". */
  owner?: string
  /** Asks the owner to make a change (a message, an email). */
  onAskOwner?: () => void
  /** Opens your plan change flow. */
  onChangePlan?: () => void
  /** Opens your payment method form. */
  onUpdatePaymentMethod?: () => void
  /** ISO 4217 code (default "USD"). */
  currency?: string
  /** BCP 47 locale (default "en-US"). */
  locale?: string
}

const TAX: TaxMode = "line"

const STATUS: Record<
  Subscription["status"],
  { label: string; tone: "ok" | "warn" | "danger" | "plain" }
> = {
  active: { label: "Active", tone: "ok" },
  trialing: { label: "Trial", tone: "warn" },
  past_due: { label: "Past due", tone: "danger" },
  canceled: { label: "Canceled", tone: "warn" },
  paused: { label: "Paused", tone: "plain" },
}

const CHECK = (
  <CheckIcon className="mt-0.5 size-4 flex-none text-emerald-700 dark:text-emerald-400" />
)

const CARD_ICON = (
  <CreditCardIcon />
)

/** "Monthly" or "Yearly". */
const intervalWord = (interval: Subscription["interval"]) =>
  interval === "month" ? "Monthly" : "Yearly"

/**
 * The current plan on the billing page:
 * name, price and status, renewal and the card, what is included, the plan's actions.
 */
export function PlanOverview(props: PlanOverviewProps) {
  const pm = props.paymentMethod
  const next = props.nextInvoice
  const { plan, subscription: sub } = props
  const money = { currency: props.currency, locale: props.locale }
  const seats = sub.seats ?? 1
  const unit = plan.price[sub.interval] ?? 0
  const per = sub.interval === "month" ? "month" : "year"
  const perPeriod = plan.perSeat ? unit * seats : unit
  const status = STATUS[sub.status]
  const canManage = props.canManage ?? true
  const seatMeter = plan.perSeat && sub.seats !== undefined && props.seatsUsed !== undefined

  const ask = (
    <AskOwner owner={props.owner ?? "the owner"} onAsk={props.onAskOwner} className="w-full" />
  )
  const actions = canManage ? (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" onClick={props.onUpdatePaymentMethod}>
        {CARD_ICON}
        Update payment method
      </Button>
      <Button onClick={props.onChangePlan}>Change plan</Button>
    </div>
  ) : (
    ask
  )

  const included = (
    <ul
      className={cn(
        "grid gap-2 text-sm",
        "sm:grid-cols-2 sm:gap-x-6",
      )}
    >
      {plan.features.map((feature) => (
        <li key={feature} className="flex items-start gap-2">
          {CHECK}
          {feature}
        </li>
      ))}
    </ul>
  )

  return (
    <>
      <section
        aria-labelledby="plan-overview-title"
        className="bg-card text-card-foreground w-full overflow-hidden rounded-xl border text-sm shadow-sm"
      >
        <header className="flex items-start justify-between gap-4 px-6 pt-6">
          <div className="grid gap-1.5">
            <h2 id="plan-overview-title" className="text-base leading-none font-semibold">
              Plan
            </h2>
            <p className="text-muted-foreground">
              The subscription for {props.workspace.replace(/\.$/, "")}.
            </p>
          </div>
          {!canManage && <ViewOnlyBadge />}
        </header>
        <div className="grid gap-6 p-6">
          <div className="grid items-start gap-6 sm:grid-cols-[1fr_auto]">
            <div className="grid gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xl font-semibold tracking-tight">{plan.name}</span>
                <StatusBadge>{intervalWord(sub.interval)}</StatusBadge>
                <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
              </div>
              <Price amount={formatMoney(perPeriod, { ...money, whole: true })}>/ {per}</Price>
              <p className="text-muted-foreground">
                {plan.perSeat && `${seats} seats × ${formatMoney(unit, money)} per seat. `}
                {TAX === "line" && "Prices exclude VAT."}
                {TAX === "inclusive" && "Prices include VAT."}
              </p>
            </div>
            <dl className="bg-muted/50 grid min-w-60 gap-2 rounded-lg px-4 py-3">
              <Row label={sub.status === "canceled" ? "Ends" : "Renews"}>
                {formatDate(sub.periodEnd, props.locale)}
              </Row>
              {next && (
                <Row label="Next charge">
                  {formatMoney(
                    TAX === "line" ? next.total - (next.tax?.amount ?? 0) : next.total,
                    money,
                  )}
                  <span className="text-muted-foreground">{taxSuffix(TAX)}</span>
                </Row>
              )}
              {pm && (
                <Row label="Pays with">
                  <span className="inline-flex items-center gap-1.5 [&_svg]:size-3.5">
                    {CARD_ICON}•••• {pm.last4}
                  </span>
                </Row>
              )}
            </dl>
          </div>
          {seatMeter && (
            <Meter
              label="Seats"
              detail={`${String(props.seatsUsed)} of ${String(seats)} used`}
              value={props.seatsUsed ?? 0}
              max={seats}
            />
          )}
          <div className="grid gap-3 border-t pt-6">
            <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              Included in {plan.name}
            </span>
            {included}
          </div>
        </div>
        <footer className="flex flex-wrap items-center justify-end gap-3 border-t px-6 py-4">
          {canManage && props.billingEmail && (
            <span className="text-muted-foreground mr-auto">
              Invoices go to {props.billingEmail}
            </span>
          )}
          {actions}
        </footer>
      </section>
    </>
  )
}

/** A big price and what it is per. */
function Price({ amount, children }: { amount: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline gap-1">
      <span className="text-3xl font-semibold tracking-tight tabular-nums">{amount}</span>
      <span className="text-muted-foreground">{children}</span>
    </div>
  )
}

/** A key and its value in the facts box. */
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right tabular-nums">{children}</dd>
    </div>
  )
}
