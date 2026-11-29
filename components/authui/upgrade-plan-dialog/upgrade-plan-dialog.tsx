"use client"

import { useId, useState, type ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

import { formatDate, formatMoney } from "../billing-kit/format"
import type { BillingInterval } from "../billing-kit/types"
import { PeriodToggle } from "../billing-pricing-kit/pricing-parts"
import { SeatStepper } from "../billing-pricing-kit/pricing-parts"
import { Spinner } from "../billing-pricing-kit/pricing-parts"
import {
  DEFAULT_TAX,
  seatsFor,
  shown,
  taxOf,
  yearlySaving,
  type PricingPlan,
  type TaxRate,
} from "../billing-pricing-kit/pricing-plans"
import {
  addMonth,
  addYear,
  attempt,
  DEFAULT_PLANS,
  START_INTERVAL,
  TAX_DISPLAY,
  taxName,
  type BillingAction,
  type PlanChoice,
} from "./upgrade-shared"

// Copyright (c) 2026 AuthUI · upgrade-plan-dialog 1.0.0 · MIT License · https://authui.pro/license

export interface UpgradePlanDialogProps {
  /** Plans to offer (the current one is left out). */
  plans?: readonly PricingPlan[]
  /** The workspace being upgraded: "Pick a plan for Example Labs." */
  workspace: string
  /** The workspace's plan now: "You're on Hobby." (left out of the offer). */
  currentPlan?: { id: string; name: string }
  /** The plan picked first (default: the recommended one). */
  defaultPlanId?: string
  /** The period shown first (default: Monthly). */
  defaultInterval?: BillingInterval
  /** Seats picked first for per-seat plans (default: the plan's minimum). */
  defaultSeats?: number
  /** Controlled open state; or leave it to the dialog's trigger. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  defaultOpen?: boolean
  /** The trigger button's label (default "Upgrade plan"); null: no trigger, open it with `open`. */
  trigger?: ReactNode | null
  /** Goes on to payment with the picked plan (your backend opens checkout). */
  onSelect: (choice: PlanChoice) => BillingAction
  /** Opens your sales form or calendar. */
  onTalkToSales: () => void
  /** False for members who can't change billing: prices only, no payment. */
  canManage?: boolean
  /** Who can change billing, for members: "Jordan Doe". */
  owner?: string
  /** Asks the owner to upgrade (a message, an email). */
  onAskOwner?: () => void
  /** Today, Unix seconds (default: now). */
  now?: number
  tax?: TaxRate
  currency?: string
  locale?: string
}

/**
 * The upgrade dialog opened from the app: pick a plan
 * (and seats)
 * and see what is due today before going to payment.
 */
export function UpgradePlanDialog({
  plans = DEFAULT_PLANS,
  workspace,
  currentPlan,
  defaultPlanId,
  defaultInterval = START_INTERVAL,
  defaultSeats,
  open: openProp,
  onOpenChange,
  defaultOpen = false,
  trigger = "Upgrade plan",
  onSelect,
  onTalkToSales,
  canManage = true,
  owner = "the owner",
  onAskOwner,
  now: nowProp,
  tax = DEFAULT_TAX,
  currency,
  locale,
}: UpgradePlanDialogProps) {
  const id = useId()
  // The clock is read once, when the block mounts (render stays pure).
  const [mountedAt] = useState(() => Math.floor(Date.now() / 1000))
  const now = nowProp ?? mountedAt
  const [openState, setOpenState] = useState(defaultOpen)
  const open = openProp ?? openState
  const setOpen = (next: boolean) => {
    setOpenState(next)
    onOpenChange?.(next)
  }
  const offered = plans.filter((plan) => plan.id !== currentPlan?.id)
  const [interval, setPeriod] = useState<BillingInterval>(defaultInterval)
  const [planId, setPlanId] = useState(
    defaultPlanId ?? offered.find((plan) => plan.recommended)?.id ?? offered[0]?.id ?? "",
  )
  const [seats, setSeats] = useState(defaultSeats ?? 1)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const format = { currency, locale }
  const unit = interval === "year" ? "year" : "month"
  const whole = (cents: number) =>
    formatMoney(shown(cents, TAX_DISPLAY, tax), { ...format, whole: true })
  const exact = (cents: number) => formatMoney(shown(cents, TAX_DISPLAY, tax), format)

  const picked = offered.find((plan) => plan.id === planId)
  const price = picked ? picked.price[interval] : null
  const count = picked ? seatsFor(picked, seats) : 1
  const subtotal = price === null ? 0 : price * count
  const due = subtotal + taxOf(subtotal, tax)
  const renews = formatDate(interval === "year" ? addYear(now) : addMonth(now), locale)

  const submit = async () => {
    if (!picked) return
    if (price === null) {
      setOpen(false)
      return onTalkToSales()
    }
    setPending(true)
    setError(null)
    const failed = await attempt(() => onSelect({ planId: picked.id, interval, seats: count }))
    setPending(false)
    setError(failed)
    if (!failed) setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger !== null && <Button onClick={() => setOpen(true)}>{trigger}</Button>}
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Upgrade your plan</DialogTitle>
          <DialogDescription>
            {currentPlan ? `You're on ${currentPlan.name}. ` : ""}Pick a plan for {workspace}.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 text-sm">
          <PeriodToggle
            value={interval}
            onValueChange={setPeriod}
            saving={yearlySaving(offered)}
            className="w-full"
          />
          <RadioGroup value={planId} onValueChange={setPlanId} aria-label="Plan" className="gap-2">
            {offered.map((plan) => {
              const planPrice = plan.price[interval]
              const selected = plan.id === planId
              return (
                <div
                  key={plan.id}
                  className={cn(
                    "rounded-lg border p-3.5 transition-colors",
                    selected && "border-foreground ring-foreground bg-muted ring-1",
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
                      <span className="text-muted-foreground text-sm">
                        {plan.short ?? plan.summary}
                      </span>
                    </Label>
                    <div className="text-right whitespace-nowrap">
                      {planPrice === null ? (
                        <p className="font-semibold">Custom</p>
                      ) : (
                        <>
                          <p className="font-semibold tabular-nums">
                            {whole(planPrice)}
                            {plan.perSeat ? " / seat" : ""} / {unit}
                          </p>
                          {interval === "year" && (
                            <p className="text-muted-foreground text-xs tabular-nums">
                              {whole(Math.round(planPrice / 12))}
                              {plan.perSeat ? " / seat" : ""} / month
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  {selected && plan.perSeat && planPrice !== null && (
                    <div className="mt-3 flex items-center justify-between gap-3 pl-7">
                      <span>
                        Seats{" "}
                        <span className="text-muted-foreground">
                          (min {String(plan.minSeats ?? 1)})
                        </span>
                      </span>
                      <SeatStepper
                        value={seatsFor(plan, seats)}
                        min={plan.minSeats ?? 1}
                        onValueChange={setSeats}
                        disabled={!canManage}
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </RadioGroup>

          {picked && price !== null ? (
            <div className="bg-muted/50 grid gap-2 rounded-lg p-4 tabular-nums">
              <p className="flex justify-between gap-4">
                <span>
                  {picked.name}
                  {picked.perSeat ? ` · ${String(count)} seats × ${exact(price)}` : ` · ${unit}ly`}
                </span>
                <span>{exact(subtotal)}</span>
              </p>
              <p className="flex justify-between gap-4">
                <span>{tax.label}</span>
                <span>{formatMoney(taxOf(subtotal, tax), format)}</span>
              </p>
              <Separator />
              <p className="flex justify-between gap-4 font-semibold">
                <span>Due today</span>
                <span>{formatMoney(due, format)}</span>
              </p>
              <p className="text-muted-foreground">
                Renews {renews} at {exact(subtotal)}
                {` + ${taxName(tax)}`}
                {picked.perSeat ? ". Add seats any time." : "."}
              </p>
            </div>
          ) : (
            picked && (
              <p className="bg-muted/50 text-muted-foreground rounded-lg p-4">
                Our team will contact you with a quote for {workspace}.
              </p>
            )
          )}
          {error && (
            <p role="alert" className="bg-destructive/10 text-destructive rounded-md px-3 py-2">
              {error}
            </p>
          )}
          {!canManage && (
            <p className="text-muted-foreground">
              Only owners and billing admins can change billing.
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          {canManage ? (
            <Button disabled={!picked || pending} onClick={() => void submit()}>
              {pending && <Spinner />}
              {price === null ? "Talk to sales" : "Continue to payment"}
            </Button>
          ) : (
            <>
              {onAskOwner && (
                <Button variant="outline" onClick={onAskOwner}>
                  Ask {owner}
                </Button>
              )}
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export type { PlanChoice } from "./upgrade-shared"
export type { PricingPlan } from "../billing-pricing-kit/pricing-plans"
