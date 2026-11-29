"use client"

import { useState, type ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { PlanHobbyBlockIsoArt } from "../illustrations/plan-hobby-block-iso-art"
import { PlanProTowerIsoArt } from "../illustrations/plan-pro-tower-iso-art"
import { PlanTeamCampusIsoArt } from "../illustrations/plan-team-campus-iso-art"
import { formatMoney } from "../billing-kit/format"
import type { BillingInterval } from "../billing-kit/types"
import { PricingIcon } from "../billing-pricing-kit/pricing-icon"
import { PeriodToggle } from "../billing-pricing-kit/pricing-parts"
import { CheckItem, Spinner } from "../billing-pricing-kit/pricing-parts"
import {
  DEFAULT_TAX,
  seatsFor,
  shown,
  yearlySaving,
  type PricingPlan,
  type TaxRate,
} from "../billing-pricing-kit/pricing-plans"
import {
  attempt,
  DEFAULT_PLANS,
  taxName,
  START_INTERVAL,
  TAX_DISPLAY,
  type BillingAction,
  type PlanChoice,
} from "./table-shared"

// Copyright (c) 2026 AuthUI · pricing-table 1.0.0 · MIT License · https://authui.pro/license

export interface PricingGridProps {
  /** Plans in order; a plan without a price becomes a "Talk to sales" strip under the cards. */
  plans?: readonly PricingPlan[]
  title?: ReactNode
  description?: ReactNode
  /** The period shown first (default: Monthly). */
  defaultInterval?: BillingInterval
  /** Starts checkout for a plan (your backend creates the session and redirects). */
  onSelect: (choice: PlanChoice) => BillingAction
  /** Opens your sales form or calendar. */
  onTalkToSales: () => void
  /** The tax your backend charges (default VAT 19% (DE)). */
  tax?: TaxRate
  currency?: string
  locale?: string
}

/** A picture (or an icon) at the top of each plan card. */
function planArt(plan: PricingPlan): ReactNode {
  const art: Record<string, ReactNode> = {
    hobby: <PlanHobbyBlockIsoArt className="h-24 w-auto sm:h-28" />,
    pro: <PlanProTowerIsoArt className="h-24 w-auto sm:h-28" />,
    team: <PlanTeamCampusIsoArt className="h-24 w-auto sm:h-28" />,
  }
  return (
    art[plan.id] ?? (
      <PricingIcon
        name={plan.perSeat ? "users" : "user"}
        className="text-muted-foreground size-8"
      />
    )
  )
}

/**
 * The pricing section: one card per self-serve plan with its price, features and a button,
 * plans sold by your team as a strip under the row.
 */
export function PricingGrid({
  plans = DEFAULT_PLANS,
  title = "Pick a plan",
  description = "Start free. Upgrade when you grow.",
  defaultInterval = START_INTERVAL,
  onSelect,
  onTalkToSales,
  tax = DEFAULT_TAX,
  currency,
  locale,
}: PricingGridProps) {
  const [interval, setPeriod] = useState<BillingInterval>(defaultInterval)
  const seats = 1
  const [pending, setPending] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const format = { currency, locale }
  const money = (cents: number) =>
    formatMoney(shown(cents, TAX_DISPLAY, tax), { ...format, whole: true })
  const selfServe = plans.filter((plan) => plan.price[interval] !== null)
  const sales = plans.filter((plan) => plan.price[interval] === null)

  const select = async (plan: PricingPlan) => {
    setPending(plan.id)
    setError(null)
    setError(
      await attempt(() => onSelect({ planId: plan.id, interval, seats: seatsFor(plan, seats) })),
    )
    setPending(null)
  }

  return (
    <section aria-labelledby="pricing-title" className="grid w-full max-w-[880px] gap-6 text-sm">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-1.5">
          <h2 id="pricing-title" className="text-2xl font-semibold tracking-tight">
            {title}
          </h2>
          <p className="text-muted-foreground text-base">{description}</p>
        </div>
        <PeriodToggle value={interval} onValueChange={setPeriod} saving={yearlySaving(plans)} />
      </header>

      <div className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
        {selfServe.map((plan) => {
          const price = plan.price[interval] ?? 0
          const unit = interval === "year" ? "year" : "month"
          // A yearly plan shows its price per month, then what is billed.
          const perMonth = interval === "year" ? Math.round(price / 12) : price
          const minSeats = plan.minSeats ?? 1
          const label = `Get ${plan.name}`
          return (
            <article
              key={plan.id}
              aria-labelledby={`plan-${plan.id}`}
              className={cn(
                "bg-card text-card-foreground flex h-full flex-col overflow-hidden rounded-xl border shadow-xs transition-shadow hover:shadow-lg",
                plan.recommended && "border-foreground ring-foreground ring-1",
              )}
            >
              <div
                aria-hidden="true"
                className="bg-muted/50 grid h-28 place-items-center border-b sm:h-32"
              >
                {planArt(plan)}
              </div>
              <div className="flex flex-1 flex-col gap-4 p-6">
                <div className="grid gap-1.5">
                  <div className="flex items-center gap-2">
                    <h3 id={`plan-${plan.id}`} className="text-base font-semibold">
                      {plan.name}
                    </h3>
                    {plan.recommended && <Badge className="rounded-md">Most popular</Badge>}
                  </div>
                  <p className="text-muted-foreground">{plan.description}</p>
                </div>
                <div className="grid gap-1">
                  <p className="flex items-baseline gap-1">
                    <span className="text-4xl font-semibold tracking-tight tabular-nums">
                      {money(perMonth)}
                    </span>
                    <span className="text-muted-foreground">
                      {plan.perSeat ? "/ seat / month" : "/ month"}
                    </span>
                  </p>
                  <p className="text-muted-foreground flex items-center gap-1.5">
                    <PricingIcon name={plan.perSeat ? "users" : "user"} className="size-4" />
                    {plan.perSeat
                      ? `Min ${String(minSeats)} seats, from ${money(price * minSeats)} / ${unit}`
                      : interval === "year" && price > 0
                        ? `${money(price)} billed yearly`
                        : "Billed per workspace"}
                  </p>
                </div>
                <ul className="grid flex-1 content-start gap-2">
                  {plan.features.map((feature) => (
                    <CheckItem key={feature}>{feature}</CheckItem>
                  ))}
                </ul>
                <Button
                  variant={plan.recommended ? "default" : "outline"}
                  className="mt-auto w-full"
                  disabled={pending !== null}
                  onClick={() => void select(plan)}
                >
                  {pending === plan.id && <Spinner />}
                  {price === 0 ? "Start for free" : label}
                </Button>
              </div>
            </article>
          )
        })}
      </div>

      {sales.map((plan) => (
        <div
          key={plan.id}
          className="bg-card text-card-foreground flex flex-wrap items-center gap-4 rounded-xl border border-dashed p-4 sm:px-5"
        >
          <span
            aria-hidden="true"
            className="bg-muted grid size-9 flex-none place-items-center rounded-md"
          >
            <PricingIcon name="building" className="size-4" />
          </span>
          <div className="grid min-w-0 flex-1 gap-0.5">
            <p className="font-medium">{plan.name}</p>
            <p className="text-muted-foreground">{plan.summary}.</p>
          </div>
          <Button variant="outline" onClick={onTalkToSales}>
            Talk to sales
            <PricingIcon name="arrowRight" className="size-4" />
          </Button>
        </div>
      ))}

      {error && (
        <p role="alert" className="bg-destructive/10 text-destructive rounded-md px-3 py-2">
          {error}
        </p>
      )}
      <p className="text-muted-foreground text-center">Prices exclude {taxName(tax)}.</p>
    </section>
  )
}
