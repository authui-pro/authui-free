"use client"

import type { ReactNode } from "react"

import { CheckIcon, CreditCardIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import { formatDate, formatMoney } from "../billing-kit/format"
import type { PaymentMethod, Plan, Subscription } from "../billing-kit/types"
import { AskOwner, ViewOnlyBadge } from "../billing-subscription-kit/subscription-parts"
import { Summary } from "../billing-subscription-kit/subscription-parts"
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
  /** The next invoice as your backend previews it, and its date (Unix seconds). */
  nextInvoice?: (Quote & { date: number }) | null
  /** Who is billed, e.g. "Example Inc., Berlin · VAT ID DE123456789". */
  billedTo?: string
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
 * the plan and what it includes on the left, the next invoice and the card on the right.
 */
export function PlanOverview(props: PlanOverviewProps) {
  const pm = props.paymentMethod
  const next = props.nextInvoice
  const { plan, subscription: sub } = props
  const money = { currency: props.currency, locale: props.locale }
  const unit = plan.price[sub.interval] ?? 0
  const per = sub.interval === "month" ? "month" : "year"
  const canManage = props.canManage ?? true
  const ask = (
    <AskOwner owner={props.owner ?? "the owner"} onAsk={props.onAskOwner} className="w-full" />
  )
  const actions = canManage ? (
    <div className="flex flex-wrap items-center gap-2">
      <Button onClick={props.onChangePlan}>Change plan</Button>
      <Button variant="outline" onClick={props.onUpdatePaymentMethod}>
        Update payment method
      </Button>
    </div>
  ) : (
    ask
  )

  const included = (
    <ul
      className={cn(
        "grid gap-2 text-sm",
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
        <div className="grid md:grid-cols-[1fr_300px]">
          <div className="grid content-start gap-5 p-6">
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                  Current plan
                </span>
                {!canManage && <ViewOnlyBadge />}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="plan-overview-title" className="text-xl font-semibold tracking-tight">
                  {plan.name}
                </h2>
                <StatusBadge>{intervalWord(sub.interval)}</StatusBadge>
              </div>
              <Price amount={formatMoney(unit, { ...money, whole: true })}>
                {plan.perSeat ? `/ seat / ${per}` : `/ ${per}`}
                {taxSuffix(TAX)}
              </Price>
            </div>
            {included}
            {actions}
          </div>
          <div className="bg-muted/50 grid content-start gap-4 border-t p-6 md:border-t-0 md:border-l">
            {next && (
              <>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">Next invoice</h3>
                  <StatusBadge>{formatDate(next.date, props.locale)}</StatusBadge>
                </div>
                <Summary quote={next} tax={TAX} total="Total" money={money} />
              </>
            )}
            {pm && (
              <div className="flex items-center gap-3 rounded-lg border px-3 py-2.5">
                <span
                  aria-hidden="true"
                  className="bg-muted text-muted-foreground grid h-6 w-9 flex-none place-items-center rounded border [&_svg]:size-3.5"
                >
                  {CARD_ICON}
                </span>
                <div className="grid min-w-0 flex-1">
                  <span className="font-medium whitespace-nowrap">
                    {pm.label} •••• {pm.last4}
                  </span>
                  {pm.expMonth !== undefined && pm.expYear !== undefined && (
                    <span className="text-muted-foreground text-xs tabular-nums">
                      Expires {String(pm.expMonth).padStart(2, "0")}/{String(pm.expYear).slice(-2)}
                    </span>
                  )}
                </div>
                {pm.isDefault && <StatusBadge>Default</StatusBadge>}
              </div>
            )}
            {props.billedTo && (
              <p className="text-muted-foreground text-xs">Billed to {props.billedTo}</p>
            )}
          </div>
        </div>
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

