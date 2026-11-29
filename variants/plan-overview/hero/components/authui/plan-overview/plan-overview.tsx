"use client"

import type { ReactNode } from "react"

import { UsersIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { formatCount } from "../billing-kit/format"
import { formatDay } from "../billing-kit/format"
import { formatDate, formatMoney } from "../billing-kit/format"
import type { PaymentMethod, Plan, Subscription } from "../billing-kit/types"
import type { UsageMetric } from "../billing-kit/types"
import { AskOwner, ViewOnlyBadge } from "../billing-subscription-kit/subscription-parts"
import { Meter } from "../billing-subscription-kit/subscription-parts"
import { taxSuffix } from "../billing-subscription-kit/subscription-parts"
import { StatusBadge, type TaxMode } from "../billing-subscription-kit/subscription-parts"
import { TeamPlanSheetSceneArt } from "../illustrations/team-plan-sheet-scene-art"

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
  /** Metered usage this period. */
  usage?: readonly UsageMetric[]
  /** When the usage numbers were taken (Unix seconds). */
  usageAsOf?: number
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

/** The hero header: the plan in a sentence, its picture beside it. */
const HERO_GRID = "grid items-center gap-2 p-6 sm:grid-cols-[1fr_280px]"
/** "Monthly" or "Yearly". */
const intervalWord = (interval: Subscription["interval"]) =>
  interval === "month" ? "Monthly" : "Yearly"

/**
 * The current plan on the billing page:
 * a header that says the plan in a sentence beside a picture of it, usage below.
 */
export function PlanOverview(props: PlanOverviewProps) {
  const pm = props.paymentMethod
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
      <Button onClick={props.onChangePlan}>Change plan</Button>
      <Button variant="outline" onClick={props.onUpdatePaymentMethod}>
        Update payment method
      </Button>
    </div>
  ) : (
    ask
  )

  const usage = props.usage && props.usage.length > 0 && (
    <div className="border-t">
      <div className="flex items-center justify-between gap-3 px-6 pt-3 text-xs">
        <span className="font-medium">Usage this period</span>
        {props.usageAsOf !== undefined && (
          <span className="text-muted-foreground">
            As of {formatDate(props.usageAsOf, props.locale)}
          </span>
        )}
      </div>
      <div className="grid sm:grid-cols-3 sm:divide-x">
        {props.usage.map((metric) => (
          <Meter
            key={metric.id}
            label={metric.label}
            detail={`${formatCount(metric.used, props.locale)} / ${formatCount(metric.limit, props.locale)}${metric.unit ? ` ${metric.unit}` : ""}`}
            value={metric.used}
            max={metric.limit}
            className="px-6 py-4"
          />
        ))}
      </div>
    </div>
  )

  return (
    <>
      <section
        aria-labelledby="plan-overview-title"
        className="bg-card text-card-foreground w-full overflow-hidden rounded-xl border text-sm shadow-sm"
      >
        <div className={HERO_GRID}>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                {props.workspace} · current plan
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="plan-overview-title" className="text-xl font-semibold tracking-tight">
                  You&apos;re on {plan.name}
                </h2>
                <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                {!canManage && <ViewOnlyBadge />}
              </div>
              <p className="text-muted-foreground">
                <Strong>{formatMoney(perPeriod, money)}</Strong>
                {taxSuffix(TAX)} per {per}
                {plan.perSeat && ` for ${String(seats)} seats`}, billed{" "}
                {intervalWord(sub.interval).toLowerCase()}.{" "}
                {sub.status === "canceled" ? "Ends" : "Renews"} on{" "}
                <Strong>{formatDate(sub.periodEnd, props.locale)}</Strong>
                {pm ? ` to card •••• ${pm.last4}.` : "."}
              </p>
            </div>
            {actions}
          </div>
          <TeamPlanSheetSceneArt className="max-sm:hidden" />
        </div>
        {usage}
        <footer className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4">
          {seatMeter && (
            <span className="flex items-center gap-2">
              <UsersIcon className="size-3.5" />
              {props.seatsUsed} of {seats} seats used
            </span>
          )}
          {props.usage && props.usage.length > 0 && (
            <span className="ml-auto">Usage resets {formatDay(sub.periodEnd, props.locale)}</span>
          )}
        </footer>
      </section>
    </>
  )
}

/** A value inside a sentence, in the foreground colour. */
function Strong({ children }: { children: ReactNode }) {
  return <span className="text-foreground font-medium tabular-nums">{children}</span>
}

