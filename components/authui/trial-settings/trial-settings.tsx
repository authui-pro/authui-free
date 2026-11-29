"use client"

import { useState } from "react"

import { ClockIcon, TriangleAlertIcon, PlusIcon, CreditCardIcon, PauseIcon } from "lucide-react"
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

import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import { formatDate } from "../billing-kit/format"
import { formatDay } from "../billing-kit/format"
import { formatMoney } from "../billing-kit/format"
import type { PaymentMethod } from "../billing-kit/types"

// Copyright (c) 2026 AuthUI · trial-settings 1.0.0 · MIT License · https://authui.pro/license
/** The workspace's free trial. Times are Unix seconds. */
export interface Trial {
  /** "Team": the plan being tried. */
  planName: string
  workspaceName: string
  startedAt: number
  endsAt: number
}

export interface TrialSettingsProps {
  trial: Trial
  /** Today (Unix seconds); default: the clock. */
  now?: number
  /** The card on file; null when none was added (nothing is charged then). */
  paymentMethod?: PaymentMethod | null
  /** The free plan the workspace returns to, e.g. "Hobby". */
  freePlanName?: string
  /** The plan after the trial: "Team · monthly" and a detail like "10 seats × $15.00". */
  planAfter?: { label: string; detail?: string }
  /** What the plan costs per period after the trial, in cents, before and with tax. */
  price?: { subtotal: number; total: number; interval: "month" | "year" }
  currency?: string
  locale?: string
  onAddCard?: () => void
  onChoosePlan?: () => void
  onChangePlan?: () => void
  onComparePlans?: () => void
  /** Ends the trial now: the workspace moves to the free plan. Resolve with an error to show it. */
  onEndTrial?: () => Promise<void | BillingError> | void
}

const DAY = 86400

/** Days of the trial, days used before today, days left. */
function trialDays(trial: Trial, now: number) {
  const total = Math.max(1, Math.round((trial.endsAt - trial.startedAt) / DAY))
  const used = Math.min(total, Math.max(0, Math.floor((now - trial.startedAt) / DAY)))
  return { total, used, left: Math.max(0, Math.ceil((trial.endsAt - now) / DAY)) }
}

/** One segment per day: used days filled, today ringed, the rest empty. */
function DayTrack({ total, used, label }: { total: number; used: number; label: string }) {
  return (
    <div role="img" aria-label={label} className="flex gap-1">
      {Array.from({ length: total }, (_, index) => (
        <i
          key={index}
          className={cn(
            "h-2 min-w-0 flex-1 rounded-full",
            index < used ? "bg-primary" : "bg-muted",
            index === used && "outline-foreground outline-2 outline-offset-1",
          )}
        />
      ))}
    </div>
  )
}

/**
 * The trial section of billing settings: days left, the plan after the trial and the card
 * .
 * Nothing is charged here: your backend ends the trial and charges the card if there is one.
 */
export function TrialSettings(props: TrialSettingsProps) {
  const [now] = useState(() => props.now ?? Date.now() / 1000)
  const canManage = true
  return <TrialCard {...props} now={now} canManage={canManage} />
}

/** The billing-settings card: the track, the plan after the trial, what happens on the last day. */
function TrialCard(props: TrialSettingsProps & { now: number; canManage: boolean }) {
  const { trial, paymentMethod, canManage } = props
  const days = trialDays(trial, props.now)
  const used = `${String(days.used)} of ${String(days.total)} days used`
  const free = props.freePlanName ?? "the free plan"
  const [confirm, setConfirm] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function endTrial() {
    setPending(true)
    setError(null)
    try {
      const result = await props.onEndTrial?.()
      if (result) setError(billingErrorMessage(result))
      else setConfirm(false)
    } catch {
      setError(billingErrorMessage({ code: "unknown" }))
    } finally {
      setPending(false)
    }
  }
  const money = (cents: number) =>
    formatMoney(cents, { currency: props.currency, locale: props.locale })
  const price = props.price
  const charge = price
    ? price.total === price.subtotal
      ? money(price.total)
      : `${money(price.total)} (${money(price.subtotal)} + VAT)`
    : null

  return (
    <section
      aria-labelledby="trial-title"
      className="bg-card text-card-foreground w-full max-w-[640px] rounded-xl border text-sm shadow-sm"
    >
      <header className="flex items-start justify-between gap-4 p-6">
        <div className="grid min-w-0 gap-1.5">
          <h2 id="trial-title" className="text-base leading-none font-semibold">
            Trial
          </h2>
          <p className="text-muted-foreground">
            {trial.workspaceName} is trying the {trial.planName} plan for {days.total} days.
          </p>
        </div>
        <div className="flex flex-none items-center gap-2">
          <Badge className="rounded-md border-transparent bg-orange-500/12 text-orange-700 dark:text-orange-400">
            <ClockIcon />
            {days.left} {days.left === 1 ? "day" : "days"} left
          </Badge>
        </div>
      </header>
      <div className="grid gap-5 px-6 pb-6">
        <div className="grid gap-2">
          <DayTrack total={days.total} used={days.used} label={used} />
          <div className="text-muted-foreground flex justify-between gap-2 text-[13px]">
            <span>Started {formatDay(trial.startedAt, props.locale)}</span>
            <span className="max-sm:hidden">Today · {formatDay(props.now, props.locale)}</span>
            <span>Ends {formatDate(trial.endsAt, props.locale)}</span>
          </div>
        </div>
        <dl className="divide-y rounded-lg border">
          {props.planAfter && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
              <dt className="text-muted-foreground w-36">Plan after trial</dt>
              <dd className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
                <span className="font-medium">{props.planAfter.label}</span>
                {props.planAfter.detail && (
                  <span className="text-muted-foreground">{props.planAfter.detail}</span>
                )}
              </dd>
              {canManage && props.onChangePlan && (
                <Button type="button" variant="outline" size="sm" onClick={props.onChangePlan}>
                  Change
                </Button>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            <dt className="text-muted-foreground w-36">Payment method</dt>
            <dd className="min-w-0 flex-1">
              {paymentMethod ? (
                <span className="font-medium">
                  {paymentMethod.label} •••• {paymentMethod.last4}
                </span>
              ) : (
                <Badge className="rounded-md border-transparent bg-orange-500/12 text-orange-700 dark:text-orange-400">
                  <TriangleAlertIcon />
                  None added
                </Badge>
              )}
            </dd>
            {canManage && (
              <Button type="button" variant="outline" size="sm" onClick={props.onAddCard}>
                {!paymentMethod && (
                  <PlusIcon />
                )}
                {paymentMethod ? "Change" : "Add"}
              </Button>
            )}
          </div>
        </dl>
        <div className="grid gap-2">
          <h3 className="font-medium">On {formatDate(trial.endsAt, props.locale)}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                key: "card",
                current: Boolean(paymentMethod),
                icon: (
                  <CreditCardIcon />
                ),
                title: paymentMethod ? "With your card" : "If you add a card",
                text: `${trial.planName} continues.${charge ? ` We charge ${charge} ${price?.interval === "year" ? "yearly" : "monthly"}.` : ""}`,
              },
              {
                key: "none",
                current: !paymentMethod,
                icon: (
                  <PauseIcon />
                ),
                title: paymentMethod ? "If you remove it" : "If you don't",
                text: `${trial.workspaceName} moves to ${free}. Nothing is charged and your data stays.`,
              },
            ].map((outcome) => (
              <div
                key={outcome.key}
                className={cn(
                  "grid gap-1 rounded-lg border px-4 py-3",
                  outcome.current && "bg-muted/50",
                )}
              >
                <span className="flex items-center gap-2 font-medium [&_svg]:size-4">
                  {outcome.icon}
                  {outcome.title}
                </span>
                <span className="text-muted-foreground text-[13px]">{outcome.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <footer className="flex flex-wrap items-center gap-2 border-t px-6 py-4">
        {canManage && (
          <Button type="button" variant="outline" size="sm" onClick={() => setConfirm(true)}>
            End trial…
          </Button>
        )}
        {canManage && (
          <AlertDialog open={confirm} onOpenChange={(open) => !pending && setConfirm(open)}>
            <AlertDialogContent size="sm">
              <AlertDialogHeader>
                <AlertDialogTitle>End the {trial.planName} trial?</AlertDialogTitle>
                <AlertDialogDescription>
                  {trial.workspaceName} moves to {free} now. Your data stays. You can upgrade again
                  at any time.
                </AlertDialogDescription>
              </AlertDialogHeader>
              {error && <p className="text-destructive text-sm">{error}</p>}
              <AlertDialogFooter>
                <AlertDialogCancel disabled={pending}>Keep trial</AlertDialogCancel>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={pending}
                  onClick={() => void endTrial()}
                >
                  {pending ? "Ending…" : "End trial"}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        {canManage && (
          <div className="ml-auto flex flex-wrap gap-2">
            {props.onComparePlans && (
              <Button type="button" variant="outline" onClick={props.onComparePlans}>
                Compare plans
              </Button>
            )}
            <Button type="button" onClick={paymentMethod ? props.onChoosePlan : props.onAddCard}>
              {paymentMethod ? "Choose plan" : "Add card"}
            </Button>
          </div>
        )}
      </footer>
    </section>
  )
}
