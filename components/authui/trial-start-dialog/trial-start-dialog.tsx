"use client"

import { useId, useState, type FormEvent } from "react"
import type { ReactNode } from "react"

import { Loader2Icon, CircleAlertIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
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
import { Switch } from "@/components/ui/switch"

import { cn } from "@/lib/utils"

import { TrialTimelineSceneArt } from "../illustrations/trial-timeline-scene-art"
import { ProviderSlot } from "../billing-checkout-kit/card-fields"
import { type BillingError, billingErrorMessage } from "../billing-kit/billing-error"
import { formatDate, formatDay } from "../billing-kit/format"
import { formatMoney, formatPrice } from "../billing-kit/format"
import type { Plan } from "../billing-kit/types"
import type { PaymentMethod } from "../billing-kit/types"
import { TrialStartedNotice } from "../billing-checkout-kit/trial-notice"

// Copyright (c) 2026 AuthUI · trial-start-dialog 1.0.0 · MIT License · https://authui.pro/license

export { TrialStartedNotice } from "../billing-checkout-kit/trial-notice"

/** What happens when the trial ends: stay monthly, stay yearly, or back to the free plan. */
export type AfterTrial = "month" | "year" | "free"

/** What the block hands your backend to start the trial. */
export interface TrialRequest {
  planId: string
  after: AfterTrial
  remind: boolean
}

export interface TrialStartDialogProps {
  /** The workspace that tries: "Example Labs". */
  workspace: string
  /** The plan to try. */
  plan: Plan
  /** The free plan it falls back to ("Hobby"). */
  freePlan: string
  trialDays: number
  /** When the trial ends and when the reminder email goes out (Unix seconds). */
  trialEnd: number
  reminderAt: number
  /** Where the reminder goes. */
  email: string
  /** Tax added to prices, e.g. { label: "VAT", rate: 0.19 } (none: prices are final). */
  tax?: { label: string; rate: number }
  /** The card on file the first charge goes to (none: card fields in the dialog). */
  paymentMethod?: PaymentMethod
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Your payment provider's secure card field, mounted in the card slot. */
  children?: ReactNode
  /** Starts the trial with your backend; resolve with a BillingError when it fails. */
  onStart: (request: TrialRequest) => Promise<void | BillingError>
  /** The toast's next step (none: no button). */
  onInviteTeam?: () => void
  currency?: string
  locale?: string
}

const SPINNER = (
  <Loader2Icon className="animate-spin" />
)

/** Start a free trial from inside your app: a dialog that asks what happens after the trial. */
export function TrialStartDialog(props: TrialStartDialogProps) {
  const id = useId()
  const { workspace, trialDays } = props
  const money = (cents: number) =>
    formatMoney(cents, { currency: props.currency, locale: props.locale })
  const plan = props.plan
  const [after, setAfter] = useState<AfterTrial>("month")
  const [remind, setRemind] = useState(true)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<BillingError | null>(null)
  const [started, setStarted] = useState(false)
  const [openState, setOpenState] = useState(false)
  const open = props.open ?? openState
  const setOpen = (next: boolean) => {
    setOpenState(next)
    props.onOpenChange?.(next)
  }

  const withCard = true
  const monthly = plan.price.month ?? 0
  const taxOf = (cents: number) => Math.round(cents * (props.tax?.rate ?? 0))
  /** The trial's dates and prices in words. */
  const t = {
    today: formatDay(props.trialEnd - trialDays * 86400, props.locale),
    ends: formatDate(props.trialEnd, props.locale),
    remind: formatDay(props.reminderAt, props.locale),
    daysBefore: Math.round((props.trialEnd - props.reminderAt) / 86400),
    price: formatPrice(monthly, "month", {
      perSeat: plan.perSeat,
      currency: props.currency,
      locale: props.locale,
    }),
    gross: money(monthly + taxOf(monthly)),
    charge: props.tax
      ? `${money(monthly)} + ${money(taxOf(monthly))} ${props.tax.label}`
      : money(monthly),
  }

  async function start(event?: FormEvent) {
    event?.preventDefault()
    if (pending) return
    setPending(true)
    setError(null)
    let result: void | BillingError
    try {
      result = await props.onStart({
        planId: plan.id,
        after,
        remind,
      })
    } catch {
      result = { code: "unknown" }
    }
    setPending(false)
    if (result) {
      setError(result)
      return
    }
    setOpen(false)
    setStarted(true)
  }

  const cardSection = (
    <div className="grid gap-2">
      <ProviderSlot>{props.children}</ProviderSlot>
    </div>
  )

  const yearly = plan.price.year
  const choices: { value: AfterTrial; title: string; detail: string }[] = [
    {
      value: "month",
      title: `Continue on ${plan.name}, monthly`,
      detail: `${t.price} · ${t.gross}${props.tax ? ` incl. ${props.tax.label}` : ""} on ${t.ends.replace(/,? \d{4}$/, "")}`,
    },
    ...(yearly
      ? [
          {
            value: "year" as const,
            title: `Continue on ${plan.name}, yearly`,
            detail: `${formatPrice(yearly, "year", { currency: props.currency, locale: props.locale })} · Save ${String(Math.round((1 - yearly / (monthly * 12)) * 100))}% · ${money(yearly + taxOf(yearly))}${props.tax ? ` incl. ${props.tax.label}` : ""} on ${t.ends.replace(/,? \d{4}$/, "")}`,
          },
        ]
      : []),
    {
      value: "free",
      title: `Go back to ${props.freePlan}`,
      detail: `No charge. ${plan.name} features turn off, data stays.`,
    },
  ]
  const afterChoice = (
    <div className="grid gap-3">
      <RadioGroup
        value={after}
        onValueChange={(value) => setAfter(value as AfterTrial)}
        aria-label="After the trial"
        className="gap-2"
      >
        {choices.map((choice) => (
          <Label
            key={choice.value}
            htmlFor={`${id}-after-${choice.value}`}
            className={cn(
              "flex items-start gap-3 rounded-lg border p-3 font-normal",
              after === choice.value && "ring-foreground ring-2",
            )}
          >
            <RadioGroupItem
              value={choice.value}
              id={`${id}-after-${choice.value}`}
              className="mt-0.5"
            />
            <span className="grid gap-0.5">
              <span className="font-medium">{choice.title}</span>
              <span className="text-muted-foreground text-xs tabular-nums">{choice.detail}</span>
            </span>
          </Label>
        ))}
      </RadioGroup>
      <div className="bg-muted/50 flex items-center justify-between gap-4 rounded-lg p-3">
        <Label htmlFor={`${id}-remind`} className="grid gap-0.5 font-normal">
          <span className="font-medium">Remind me {t.daysBefore} days before</span>
          <span className="text-muted-foreground text-xs">
            Email on {t.remind} to {props.email}
          </span>
        </Label>
        <Switch id={`${id}-remind`} checked={remind} onCheckedChange={setRemind} />
      </div>
    </div>
  )

  const errorAlert = error && (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertDescription>{billingErrorMessage(error)}</AlertDescription>
    </Alert>
  )

  const notice = (
    <TrialStartedNotice
      plan={plan.name}
      ends={t.ends}
      remind={t.remind}
      onInviteTeam={props.onInviteTeam}
    />
  )

  return (
    <div className="grid justify-items-start gap-3">
      <Button type="button" onClick={() => setOpen(true)}>
        Start a free trial
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[30rem]">
          <form id={`${id}-form`} onSubmit={start} className="grid gap-4">
            <DialogHeader className="items-center text-center">
              <TrialTimelineSceneArt className="max-w-full" />
              <DialogTitle>
                Start a {trialDays}-day {plan.name} trial for {workspace}
              </DialogTitle>
              <DialogDescription>
                The trial ends on <span className="text-foreground font-medium">{t.ends}</span>.
                {" Choose what happens next now, change it anytime."}
              </DialogDescription>
            </DialogHeader>
            {afterChoice}
            {props.paymentMethod ? (
              <p className="text-muted-foreground text-xs">
                Charged to •••• {props.paymentMethod.last4} if you continue.
              </p>
            ) : (
              <>
                {withCard && cardSection}
              </>
            )}
            {errorAlert}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Not now
              </Button>
              <Button type="submit" disabled={pending}>
                {pending && SPINNER}
                Start trial
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {started && notice}
    </div>
  )
}
