"use client"

import { useId, useState, type FormEvent } from "react"
import { Loader2Icon, CircleAlertIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { TrialPagePencilArt } from "../illustrations/trial-page-pencil-art"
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
 * a card with what happens today, at the reminder and on the last day.
 */
export function TrialStart(props: TrialStartProps) {
  const id = useId()
  const { workspace, trialDays } = props
  const money = (cents: number) =>
    formatMoney(cents, { currency: props.currency, locale: props.locale })
  const plan = props.plan
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<BillingError | null>(null)
  const [started, setStarted] = useState(false)

  const withCard = false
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
      className="bg-card text-card-foreground grid w-full max-w-[26rem] gap-5 rounded-xl border p-6"
    >
      <div className="grid justify-items-center gap-2 text-center">
        <TrialPagePencilArt className="max-w-full" />
        <h2 id={`${id}-title`} className="text-lg font-semibold">
          Try {plan.name} free for {trialDays} days
        </h2>
        <p className="text-muted-foreground text-sm text-balance">
          {`No card needed. Every ${plan.name} feature for ${workspace} until ${t.ends}.`}
        </p>
      </div>
      <TrialTimeline stops={stops} />
      {errorAlert}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending && SPINNER}
        Start free trial
      </Button>
      <p className="text-muted-foreground text-center text-xs">
        Nothing is charged and nothing renews by itself.
      </p>
    </form>
  )

}
