"use client"

import { useId, useState, type FormEvent } from "react"
import type { ReactNode } from "react"

import { Loader2Icon, CheckIcon, CircleAlertIcon, ArrowRightIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"

import { cn } from "@/lib/utils"

import { ProviderSlot } from "../billing-checkout-kit/card-fields"
import { TrialStartedNotice } from "../billing-checkout-kit/trial-notice"
import { type BillingError, billingErrorMessage } from "../billing-kit/billing-error"
import { formatDate } from "../billing-kit/format"
import { formatDay } from "../billing-kit/format"
import { formatMoney, formatPrice } from "../billing-kit/format"
import type { Plan } from "../billing-kit/types"

// Copyright (c) 2026 AuthUI · trial-plan-picker 1.0.0 · MIT License · https://authui.pro/license

/** What the block hands your backend to start the trial. */
export interface TrialPlanRequest {
  planId: string
}

export interface TrialPlanPickerProps {
  /** The workspace that tries: "Example Labs". */
  workspace: string
  /** The plans to try, side by side; the first is picked. "recommended" gets a Popular badge. */
  plans: readonly Plan[]
  trialDays: number
  /** When the trial ends and when the reminder email goes out (Unix seconds). */
  trialEnd: number
  reminderAt: number
  /** Your payment provider's secure card field, mounted in the card slot. */
  children?: ReactNode
  /** Starts the trial with your backend; resolve with a BillingError when it fails. */
  onStart: (request: TrialPlanRequest) => Promise<void | BillingError>
  /** The toast's next step (none: no button). */
  onInviteTeam?: () => void
  currency?: string
  locale?: string
}

const SPINNER = (
  <Loader2Icon className="animate-spin" />
)

/** Two (or more) plans to try side by side, an optional card, Start trial. */
export function TrialPlanPicker(props: TrialPlanPickerProps) {
  const id = useId()
  const { workspace, trialDays } = props
  const money = (cents: number) =>
    formatMoney(cents, { currency: props.currency, locale: props.locale })
  const [planId, setPlanId] = useState(props.plans[0]?.id ?? "")
  const plan = props.plans.find((candidate) => candidate.id === planId) ?? props.plans[0]!
  const [addCard, setAddCard] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<BillingError | null>(null)
  const [started, setStarted] = useState(false)
  const withCard = addCard

  async function start(event: FormEvent) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError(null)
    let result: void | BillingError
    try {
      result = await props.onStart({
        planId: plan.id,
      })
    } catch {
      result = { code: "unknown" }
    }
    setPending(false)
    if (result) {
      setError(result)
      return
    }
    setStarted(true)
  }

  if (started)
    return (
      <TrialStartedNotice
        plan={plan.name}
        ends={formatDate(props.trialEnd, props.locale)}
        remind={formatDay(props.reminderAt, props.locale)}
        onInviteTeam={props.onInviteTeam}
      />
    )

  return (
    <form
      onSubmit={start}
      aria-labelledby={`${id}-title`}
      className="bg-card text-card-foreground grid w-full max-w-[40rem] gap-5 rounded-xl border p-6"
    >
      <div className="grid gap-1">
        <h2 id={`${id}-title`} className="text-lg font-semibold">
          Pick a plan to try
        </h2>
        <p className="text-muted-foreground text-sm">
          {trialDays} days free on either plan. You can switch during the trial.
        </p>
      </div>
      <RadioGroup
        value={plan.id}
        onValueChange={setPlanId}
        aria-label="Plan to try"
        className="grid gap-3 sm:grid-cols-2"
      >
        {props.plans.map((option) => (
          <Label
            key={option.id}
            htmlFor={`${id}-plan-${option.id}`}
            className={cn(
              "grid content-start gap-3 rounded-lg border p-4 font-normal",
              option.id === plan.id && "ring-foreground ring-2",
            )}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-base font-semibold">
                {option.name}
                {option.recommended && <Badge className="rounded-md">Popular</Badge>}
              </span>
              <RadioGroupItem value={option.id} id={`${id}-plan-${option.id}`} />
            </span>
            <span className="text-muted-foreground text-sm">
              <b className="text-foreground text-xl font-semibold">
                {money(0).replace(/\.00$/, "")}
              </b>{" "}
              for {trialDays} days, then{" "}
              {formatPrice(option.price.month ?? 0, "month", {
                perSeat: option.perSeat,
                currency: props.currency,
                locale: props.locale,
              })}
            </span>
            <ul className="grid gap-1.5 text-sm">
              {option.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 size-4 flex-none text-emerald-700 dark:text-emerald-400" />
                  {feature}
                </li>
              ))}
            </ul>
          </Label>
        ))}
      </RadioGroup>
      <div className="bg-muted/50 flex items-center justify-between gap-4 rounded-lg p-3">
        <Label htmlFor={`${id}-add-card`} className="grid gap-0.5 font-normal">
          <span className="font-medium">Add a card now</span>
          <span className="text-muted-foreground text-xs">
            Optional. Skip it and we&apos;ll ask before the trial ends on{" "}
            {formatDay(props.trialEnd, props.locale)}.
          </span>
        </Label>
        <Switch id={`${id}-add-card`} checked={addCard} onCheckedChange={setAddCard} />
      </div>
      {withCard && (
        <div className="grid gap-2">
          <ProviderSlot>{props.children}</ProviderSlot>
        </div>
      )}
      {error && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{billingErrorMessage(error)}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-muted-foreground text-sm">
          Trial for {workspace} · no charge today
        </span>
        <Button type="submit" disabled={pending}>
          {pending && SPINNER}
          Start {plan.name} trial
          <ArrowRightIcon />
        </Button>
      </div>
    </form>
  )
}
