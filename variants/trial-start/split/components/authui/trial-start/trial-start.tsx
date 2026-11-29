"use client"

import { useId, useState, type FormEvent } from "react"
import { Loader2Icon, CircleAlertIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  type CardDraft,
  CardFields,
  type CardInput,
  cardInput,
  EMPTY_CARD,
} from "../billing-checkout-kit/card-fields"
import { type BillingError, billingErrorMessage } from "../billing-kit/billing-error"
import { formatDate, formatDay } from "../billing-kit/format"
import { formatMoney, formatPrice } from "../billing-kit/format"
import type { Plan } from "../billing-kit/types"
import { TrialTimeline } from "./trial-parts"
import { TrialStartedNotice } from "../billing-checkout-kit/trial-notice"

// Copyright (c) 2026 AuthUI · trial-start 1.0.0 · MIT License · https://authui.pro/license

export { TrialStartedNotice } from "../billing-checkout-kit/trial-notice"

/** What happens when the trial ends: stay monthly, stay yearly, or back to the free plan. */
export type AfterTrial = "month" | "year" | "free"

/** What the block hands your backend to start the trial. */
export interface TrialRequest {
  planId: string
  /** Our own fields' card (null when none was given): hand it to your provider's tokenizer. */
  card: CardInput | null
}

export interface TrialStartProps {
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

/**
 * Start a free trial:
 * the dated timeline to the first charge beside the card form.
 */
export function TrialStart(props: TrialStartProps) {
  const id = useId()
  const { workspace, trialDays } = props
  const money = (cents: number) =>
    formatMoney(cents, { currency: props.currency, locale: props.locale })
  const plan = props.plan
  const [card, setCard] = useState<CardDraft>(EMPTY_CARD)
  const [cardInvalid, setCardInvalid] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<BillingError | null>(null)
  const [started, setStarted] = useState(false)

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
    const typed = withCard ? cardInput(card) : null
    if (withCard && !typed) {
      setCardInvalid(true)
      return
    }
    setPending(true)
    setError(null)
    let result: void | BillingError
    try {
      result = await props.onStart({
        planId: plan.id,
        card: typed,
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

  const stops = [
    {
      icon: "start" as const,
      title: `Today, ${t.today}`,
      description: withCard
        ? "Trial starts, card is saved, not charged."
        : `Full ${plan.name} access starts right away.`,
    },
    {
      icon: "remind" as const,
      title: t.remind,
      description: `We email ${props.email} ${String(t.daysBefore)} days before the end.`,
    },
    {
      icon: "end" as const,
      title: withCard ? `${t.ends} · ${t.gross}` : t.ends,
      description: withCard
        ? `First charge: ${t.charge}, then monthly.`
        : `Trial ends. Add a card to stay on ${plan.name}, or you move back to ${props.freePlan}. Your data stays.`,
    },
  ]

  const cardSection = (
    <div className="grid gap-2">
      <Label htmlFor={`${id}-card`}>Card</Label>
      <CardFields
        id={`${id}-card`}
        value={card}
        disabled={pending}
        invalid={cardInvalid}
        onChange={(next) => {
          setCard(next)
          setCardInvalid(false)
        }}
      />
      {cardInvalid && (
        <p className="text-destructive text-xs">
          Enter the full card number, expiry date and security code.
        </p>
      )}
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

  if (started) return notice

  return (
    <form
      onSubmit={start}
      aria-labelledby={`${id}-title`}
      className="bg-card text-card-foreground grid w-full max-w-[45rem] overflow-hidden rounded-xl border md:grid-cols-2"
    >
      <div className="bg-muted/50 grid content-start gap-5 border-b p-6 md:border-r md:border-b-0 md:p-7">
        <div className="grid gap-1">
          <span className="text-muted-foreground text-sm">
            {plan.name} plan for {workspace} · {trialDays}-day free trial
          </span>
          <span className="flex items-baseline gap-2">
            <b className="text-3xl font-semibold tabular-nums">{money(0)}</b>
            <span className="text-muted-foreground text-sm">today</span>
          </span>
          <span className="text-muted-foreground text-sm">
            then {t.price}
            {props.tax && ` + ${props.tax.label}`}
          </span>
        </div>
        <TrialTimeline stops={stops} />
        <p className="text-muted-foreground text-xs">
          Cancel before {t.ends.replace(/,? \d{4}$/, "")} in Settings → Billing and you pay nothing.
        </p>
      </div>
      <div className="grid content-start gap-4 p-6 md:p-7">
        <div className="grid gap-1">
          <h2 id={`${id}-title`} className="text-lg font-semibold">
            Start your trial
          </h2>
          <p className="text-muted-foreground text-sm">
            We ask for a card so {plan.name} keeps working after the trial.
          </p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-email`}>Email</Label>
          <Input id={`${id}-email`} type="email" readOnly value={props.email} />
        </div>
        {withCard && cardSection}
        <div className="bg-muted/50 flex justify-between rounded-lg px-3 py-2.5 text-sm font-medium">
          <span>Due today</span>
          <span className="tabular-nums">{money(0)}</span>
        </div>
        {errorAlert}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending && SPINNER}
          Start {trialDays}-day trial
        </Button>
      </div>
    </form>
  )
}
