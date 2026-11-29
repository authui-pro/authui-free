"use client"

import { useId, useState, type ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

import { UpgradeRocketInkArt } from "../illustrations/upgrade-rocket-ink-art"
import { formatMoney } from "../billing-kit/format"
import type { BillingInterval } from "../billing-kit/types"
import { PricingIcon } from "../billing-pricing-kit/pricing-icon"
import { PeriodToggle } from "../billing-pricing-kit/pricing-parts"
import { SeatStepper } from "../billing-pricing-kit/pricing-parts"
import { Spinner } from "../billing-pricing-kit/pricing-parts"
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
  START_INTERVAL,
  TAX_DISPLAY,
  taxName,
  type BillingAction,
  type PlanChoice,
} from "./table-shared"

// Copyright (c) 2026 AuthUI · pricing-table 1.0.0 · MIT License · https://authui.pro/license

export interface PricingSplitProps {
  /** Plans in order; a plan without a price is sold by your team (Talk to sales). */
  plans?: readonly PricingPlan[]
  eyebrow?: ReactNode
  title?: ReactNode
  description?: ReactNode
  /** The plan picked first (default: the recommended one). */
  defaultPlanId?: string
  /** The period shown first (default: Monthly). */
  defaultInterval?: BillingInterval
  /** Seats picked first for per-seat plans (default: the plan's minimum). */
  defaultSeats?: number
  /** Starts checkout with the picked plan, period and seats. */
  onSelect: (choice: PlanChoice) => BillingAction
  /** Opens your sales form or calendar. */
  onTalkToSales: () => void
  tax?: TaxRate
  currency?: string
  locale?: string
}

/**
 * A pitch beside a plan picker: the picked plan opens with what it adds
 * and a seat stepper,
 * and the button says the total before checkout.
 */
export function PricingSplit({
  plans = DEFAULT_PLANS,
  eyebrow = "Pricing",
  title = "Pay for the team you have",
  description = "Add seats as you grow. Switch or cancel any time.",
  defaultPlanId,
  defaultInterval = START_INTERVAL,
  defaultSeats,
  onSelect,
  onTalkToSales,
  tax = DEFAULT_TAX,
  currency,
  locale,
}: PricingSplitProps) {
  const id = useId()
  const [interval, setPeriod] = useState<BillingInterval>(defaultInterval)
  const [planId, setPlanId] = useState(
    defaultPlanId ?? plans.find((plan) => plan.recommended)?.id ?? plans[0]?.id ?? "",
  )
  const [seats, setSeats] = useState(defaultSeats ?? 1)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const format = { currency, locale }
  const money = (cents: number, whole = true) =>
    formatMoney(shown(cents, TAX_DISPLAY, tax), { ...format, whole })
  const unit = interval === "year" ? "year" : "month"
  const picked = plans.find((plan) => plan.id === planId)
  const pickedPrice = picked ? picked.price[interval] : null
  const pickedSeats = picked ? seatsFor(picked, seats) : 1
  const total = pickedPrice === null ? null : pickedPrice * pickedSeats

  const submit = async () => {
    if (!picked) return
    if (pickedPrice === null) return onTalkToSales()
    setPending(true)
    setError(null)
    setError(await attempt(() => onSelect({ planId: picked.id, interval, seats: pickedSeats })))
    setPending(false)
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="bg-card text-card-foreground grid w-full max-w-[880px] overflow-hidden rounded-xl border text-sm shadow-sm md:grid-cols-[18.75rem_1fr]"
    >
      <div className="bg-muted/50 flex flex-col gap-4 border-b p-6 md:border-r md:border-b-0 md:p-7">
        <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
          {eyebrow}
        </p>
        <h2 id={`${id}-title`} className="text-3xl font-semibold tracking-tight text-balance">
          {title}
        </h2>
        <p className="text-muted-foreground">{description}</p>
        <PeriodToggle
          value={interval}
          onValueChange={setPeriod}
          saving={yearlySaving(plans)}
          className="w-fit"
        />
        <div aria-hidden="true" className="mt-auto hidden justify-center pt-6 md:flex">
          <UpgradeRocketInkArt className="h-40 w-auto" />
        </div>
      </div>

      <div className="grid content-start gap-3 p-5 md:p-7">
        <RadioGroup value={planId} onValueChange={setPlanId} aria-label="Plan" className="gap-3">
          {plans.map((plan) => {
            const price = plan.price[interval]
            const selected = plan.id === planId
            return (
              <div
                key={plan.id}
                className={cn(
                  "rounded-lg border p-4 transition-colors",
                  selected && "border-foreground ring-foreground ring-1",
                )}
              >
                <div className="flex items-start gap-3">
                  <RadioGroupItem value={plan.id} id={`${id}-${plan.id}`} className="mt-0.5" />
                  <Label
                    htmlFor={`${id}-${plan.id}`}
                    className="grid flex-1 cursor-pointer gap-1 font-normal"
                  >
                    <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
                      {plan.name}
                      {plan.recommended && <Badge className="rounded-md">Recommended</Badge>}
                    </span>
                    <span className="text-muted-foreground text-sm">{plan.summary}</span>
                  </Label>
                  <div className="text-right">
                    {price === null ? (
                      <>
                        <p className="font-semibold">Custom</p>
                        <p className="text-muted-foreground text-xs">
                          {plan.audience?.toLowerCase()}
                        </p>
                      </>
                    ) : price === 0 ? (
                      <>
                        <p className="font-semibold">{money(0)}</p>
                        <p className="text-muted-foreground text-xs">free</p>
                      </>
                    ) : (
                      <>
                        <p className="whitespace-nowrap">
                          <span className="font-semibold tabular-nums">
                            {money(interval === "year" ? Math.round(price / 12) : price)}
                          </span>
                          <span className="text-muted-foreground">
                            {plan.perSeat ? " / seat / month" : " / month"}
                          </span>
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {interval === "year"
                            ? `${money(price)} ${plan.perSeat ? "per seat yearly" : "billed yearly"}`
                            : "billed monthly"}
                        </p>
                      </>
                    )}
                  </div>
                </div>
                {selected && plan.details && plan.details.length > 0 && (
                  <div className="mt-4 grid gap-3 border-t pt-4 md:ml-7">
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {plan.details.map((detail) => (
                        <li key={detail} className="flex items-start gap-2">
                          <PricingIcon
                            name="check"
                            className="text-muted-foreground mt-0.5 size-4 flex-none"
                          />
                          {detail}
                        </li>
                      ))}
                    </ul>
                    {plan.perSeat && price !== null && (
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-medium">Seats</span>
                        <SeatStepper
                          value={seatsFor(plan, seats)}
                          min={plan.minSeats ?? 1}
                          onValueChange={setSeats}
                        />
                        <span className="text-muted-foreground ml-auto tabular-nums">
                          {seatsFor(plan, seats)} × {money(price)} ={" "}
                          <b className="text-foreground font-semibold">
                            {money(price * seatsFor(plan, seats))}
                          </b>{" "}
                          / {unit}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </RadioGroup>

        {error && (
          <p role="alert" className="bg-destructive/10 text-destructive rounded-md px-3 py-2">
            {error}
          </p>
        )}
        <Button className="mt-2 w-full" disabled={!picked || pending} onClick={() => void submit()}>
          {pending && <Spinner />}
          {!picked || total === null
            ? "Talk to sales"
            : total === 0
              ? `Continue with ${picked.name}`
              : `Continue with ${picked.name} · ${money(total)} / ${unit}`}
        </Button>
        <p className="text-muted-foreground text-center">
          {TAX_DISPLAY === "inclusive"
            ? `Prices include ${tax.label}. `
            : `Prices exclude ${taxName(tax)}. `}
          {interval === "year"
            ? "Renews yearly; cancel any time before renewal."
            : "Renews monthly; cancel any time."}
        </p>
      </div>
    </section>
  )
}
