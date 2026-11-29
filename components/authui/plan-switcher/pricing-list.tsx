"use client"

import { useId, useState } from "react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { formatDate, formatDay, formatMoney } from "../billing-kit/format"
import type { BillingInterval, Subscription } from "../billing-kit/types"
import { PricingIcon } from "../billing-pricing-kit/pricing-icon"
import { PeriodToggle } from "../billing-pricing-kit/pricing-parts"
import { Spinner } from "../billing-pricing-kit/pricing-parts"
import {
  DEFAULT_TAX,
  shown,
  yearlySaving,
  type PricingPlan,
  type TaxRate,
} from "../billing-pricing-kit/pricing-plans"
import {
  addYear,
  attempt,
  DEFAULT_PLANS,
  TAX_DISPLAY,
  taxName,
  type BillingAction,
  type PlanChoice,
} from "./switcher-shared"

// Copyright (c) 2026 AuthUI · plan-switcher 1.0.0 · MIT License · https://authui.pro/license

export interface PricingListProps {
  /** Plans from the smallest to the biggest: lower ones downgrade, higher ones upgrade. */
  plans?: readonly PricingPlan[]
  /** The workspace's subscription, with the start of the current period. */
  subscription: Subscription & { periodStart: number }
  /** The workspace's name: "Example Inc. is on Team". */
  workspace: string
  /** Members using a seat now; plans with fewer members warn who loses access. */
  seatsUsed: number
  /** Upgrades now (prorated) or downgrades at the end of the period: your backend decides. */
  onChangePlan: (choice: PlanChoice) => BillingAction
  /** Moves the current plan to yearly billing. */
  onSwitchToYearly: () => BillingAction
  /** Opens your sales form or calendar. */
  onTalkToSales: () => void
  /** False for members who can't change billing: prices only, no buttons. */
  canManage?: boolean
  /** Who can change billing, for members: "Jordan Doe". */
  owner?: string
  /** Asks the owner to change the plan (a message, an email). */
  onAskOwner?: () => void
  /** Today, Unix seconds (default: now). */
  now?: number
  tax?: TaxRate
  currency?: string
  locale?: string
}

type Pending = { plan: PricingPlan; kind: "upgrade" | "downgrade" } | { kind: "yearly" }

/**
 * The plans inside billing settings: the current one marked, upgrades start now, downgrades at
 * the end of the period (with who loses access), and a switch to yearly billing.
 */
export function PricingList({
  plans = DEFAULT_PLANS,
  subscription,
  workspace,
  seatsUsed,
  onChangePlan,
  onSwitchToYearly,
  onTalkToSales,
  canManage = true,
  owner = "the owner",
  onAskOwner,
  now: nowProp,
  tax = DEFAULT_TAX,
  currency,
  locale,
}: PricingListProps) {
  const id = useId()
  // The clock is read once, when the block mounts (render stays pure).
  const [mountedAt] = useState(() => Math.floor(Date.now() / 1000))
  const now = nowProp ?? mountedAt
  const [interval, setPeriod] = useState<BillingInterval>(subscription.interval)
  const [confirm, setConfirm] = useState<Pending | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const format = { currency, locale }
  const money = (cents: number, whole = true) =>
    formatMoney(shown(cents, TAX_DISPLAY, tax), { ...format, whole })
  const currentIndex = plans.findIndex((plan) => plan.id === subscription.planId)
  const current = plans[currentIndex]
  const seats = subscription.seats ?? 1
  const periodEnd = formatDate(subscription.periodEnd, locale)
  const lostOn = (plan: PricingPlan) =>
    plan.members !== undefined && seatsUsed > plan.members ? seatsUsed - plan.members : 0

  // Monthly → yearly for the current plan: what it costs a year, and what is charged when.
  const monthTotal = (current?.price.month ?? 0) * (current?.perSeat ? seats : 1)
  const yearTotal = (current?.price.year ?? 0) * (current?.perSeat ? seats : 1)
  const canSwitch = subscription.interval === "month" && monthTotal > 0 && yearTotal > 0
  const span = Math.max(1, subscription.periodEnd - subscription.periodStart)
  const unused = Math.round((monthTotal * Math.max(0, subscription.periodEnd - now)) / span)
  const dueToday = Math.max(0, yearTotal - unused)
  const exact = (cents: number) => `${formatMoney(cents, format)} + ${taxName(tax)}`
  const switchTerms = `Starts now · unused time credited. ${exact(dueToday)} today, renews ${formatDate(addYear(now), locale)}.`
  const run = async () => {
    if (!confirm) return
    setBusy(true)
    setError(null)
    const failed = await attempt(() =>
      confirm.kind === "yearly"
        ? onSwitchToYearly()
        : onChangePlan({
            planId: confirm.plan.id,
            interval,
            seats: confirm.plan.perSeat ? Math.max(confirm.plan.minSeats ?? 1, seats) : 1,
          }),
    )
    setBusy(false)
    setError(failed)
    setConfirm(null)
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="bg-card text-card-foreground w-full max-w-[720px] overflow-hidden rounded-xl border text-sm shadow-sm"
    >
      <header className="flex flex-wrap items-start justify-between gap-4 p-6">
        <div className="grid min-w-0 flex-1 gap-1.5">
          <div className="flex items-center gap-2">
            <h2 id={`${id}-title`} className="text-base leading-none font-semibold">
              Change plan
            </h2>
            {!canManage && (
              <Badge variant="outline" className="rounded-md">
                View only
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground">
            {workspace} is on{" "}
            <b className="text-foreground font-medium">
              {current?.name ?? "no plan"},{" "}
              {subscription.interval === "year" ? "yearly" : "monthly"}
            </b>
            {current?.perSeat && ` · ${String(seatsUsed)} of ${String(seats)} seats used`} · renews{" "}
            {periodEnd}.
          </p>
        </div>
        <PeriodToggle value={interval} onValueChange={setPeriod} saving={yearlySaving(plans)} />
      </header>

      {canManage && canSwitch && current && (
        <div className="bg-muted/50 mx-6 mb-6 flex flex-wrap items-center gap-3 rounded-lg p-4">
          <PricingIcon name="calendar" className="text-muted-foreground size-4 flex-none" />
          <div className="grid min-w-0 flex-1 gap-0.5">
            <p className="font-medium">
              Switch {current.name} to yearly: {money(yearTotal)} instead of{" "}
              {money(monthTotal * 12)} a year
            </p>
            <p className="text-muted-foreground">{switchTerms}</p>
          </div>
          <Button variant="outline" onClick={() => setConfirm({ kind: "yearly" })}>
            Switch to yearly
          </Button>
        </div>
      )}

      <ul className="divide-y border-t">
        {plans.map((plan, index) => {
          const isCurrent = index === currentIndex
          const price = plan.price[interval]
          const lost = lostOn(plan)
          const unit = interval === "year" ? "year" : "month"
          return (
            <li
              key={plan.id}
              className={cn(
                "grid gap-3 px-6 py-4 sm:grid-cols-[8.5rem_9rem_1fr_auto] sm:items-center",
                isCurrent && "bg-muted",
              )}
            >
              <div className="grid gap-0.5">
                <p className="flex items-center gap-2 font-medium">
                  {plan.name}
                  {isCurrent && (
                    <Badge variant="secondary" className="rounded-md">
                      Current
                    </Badge>
                  )}
                </p>
                <p className="text-muted-foreground">
                  {isCurrent && plan.perSeat
                    ? `${String(seatsUsed)} of ${String(seats)} seats used`
                    : plan.audience}
                </p>
              </div>
              <div className="grid gap-0.5">
                <p className="whitespace-nowrap">
                  {price === null ? (
                    <span className="font-medium">Custom</span>
                  ) : (
                    <>
                      <span className="font-medium tabular-nums">{money(price)}</span>
                      {price > 0 && (
                        <span className="text-muted-foreground">
                          {plan.perSeat ? ` / seat / ${unit}` : ` / ${unit}`}
                        </span>
                      )}
                    </>
                  )}
                </p>
                <p className="text-muted-foreground">
                  {price === null
                    ? "annual contract"
                    : price === 0
                      ? "free"
                      : isCurrent && plan.perSeat
                        ? `${money(price * seats, false)} now`
                        : plan.perSeat
                          ? `min ${String(plan.minSeats ?? 1)} seats`
                          : "flat price"}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {isCurrent && plan.perSeat && (
                  <Badge variant="secondary" className="rounded-md font-normal">
                    {seats} seats
                  </Badge>
                )}
                {plan.limits.map((limit) => (
                  <Badge key={limit} variant="secondary" className="rounded-md font-normal">
                    {limit}
                  </Badge>
                ))}
              </div>
              <div className="grid justify-items-start gap-1 sm:justify-items-end">
                {isCurrent ? (
                  <span className="text-muted-foreground">Your plan</span>
                ) : !canManage ? null : price === null ? (
                  <Button size="sm" onClick={onTalkToSales}>
                    Talk to sales
                  </Button>
                ) : index < currentIndex ? (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setConfirm({ plan, kind: "downgrade" })}
                    >
                      Downgrade
                    </Button>
                    {lost > 0 && (
                      <span className="flex items-center gap-1 text-xs text-orange-700 dark:text-orange-400">
                        <PricingIcon name="alert" className="size-3.5" />
                        {lost} members lose access
                      </span>
                    )}
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirm({ plan, kind: "upgrade" })}
                  >
                    Upgrade
                  </Button>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {error && (
        <p
          role="alert"
          className="bg-destructive/10 text-destructive mx-6 mb-4 rounded-md px-3 py-2"
        >
          {error}
        </p>
      )}
      <footer className="text-muted-foreground flex flex-wrap items-center gap-3 border-t px-6 py-4">
        {canManage ? (
          <p className="flex items-center gap-2">
            <PricingIcon name="info" className="size-4 flex-none" />
            Downgrades take effect on {periodEnd}. Upgrades start now and are prorated.
          </p>
        ) : (
          <>
            <p className="flex-1">Only owners and billing admins can change billing.</p>
            {onAskOwner && (
              <Button variant="outline" onClick={onAskOwner}>
                Ask {owner}
              </Button>
            )}
          </>
        )}
      </footer>

      <AlertDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && !busy && setConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm?.kind === "yearly"
                ? `Switch ${current?.name ?? "your plan"} to yearly?`
                : confirm?.kind === "downgrade"
                  ? `Downgrade to ${confirm.plan.name}?`
                  : `Upgrade to ${confirm?.plan.name ?? ""}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm?.kind === "yearly"
                ? switchTerms
                : confirm?.kind === "downgrade"
                  ? `${workspace} stays on ${current?.name ?? "its plan"} until ${periodEnd}, then moves to ${confirm.plan.name}.`
                  : `${confirm?.plan.name ?? "The plan"} starts now; unused time on ${current?.name ?? "your plan"} is credited.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {confirm?.kind === "downgrade" && lostOn(confirm.plan) > 0 && (
            <p className="flex items-start gap-2 text-sm text-orange-700 dark:text-orange-400">
              <PricingIcon name="alert" className="mt-0.5 size-4 flex-none" />
              {lostOn(confirm.plan)} members lose access on{" "}
              {formatDay(subscription.periodEnd, locale)}.
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Keep {current?.name ?? "plan"}</AlertDialogCancel>
            <Button
              variant={
                confirm?.kind === "downgrade" && lostOn(confirm.plan) > 0
                  ? "destructive"
                  : "default"
              }
              disabled={busy}
              onClick={() => void run()}
            >
              {busy && <Spinner />}
              {confirm?.kind === "yearly"
                ? "Switch to yearly"
                : confirm?.kind === "downgrade"
                  ? "Downgrade"
                  : "Upgrade"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
