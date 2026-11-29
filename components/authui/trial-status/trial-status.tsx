"use client"

import { useState } from "react"

import { CreditCardIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { formatDate, formatDay } from "../billing-kit/format"
import type { PaymentMethod } from "../billing-kit/types"
import { TrialCalendarInkArt } from "../illustrations/trial-calendar-ink-art"

// Copyright (c) 2026 AuthUI · trial-status 1.0.0 · MIT License · https://authui.pro/license

/** The workspace's free trial. Times are Unix seconds. */
export interface Trial {
  /** "Team": the plan being tried. */
  planName: string
  workspaceName: string
  startedAt: number
  endsAt: number
}

export interface TrialStatusProps {
  trial: Trial
  /** Today (Unix seconds); default: the clock. */
  now?: number
  /** The card on file; null when none was added (nothing is charged then). */
  paymentMethod?: PaymentMethod | null
  locale?: string
  onAddCard?: () => void
  onChoosePlan?: () => void
}

const DAY = 86400

/** Days of the trial, days used before today, days left. */
function trialDays(trial: Trial, now: number) {
  const total = Math.max(1, Math.round((trial.endsAt - trial.startedAt) / DAY))
  const used = Math.min(total, Math.max(0, Math.floor((now - trial.startedAt) / DAY)))
  return { total, used, left: Math.max(0, Math.ceil((trial.endsAt - now) / DAY)) }
}

/**
 * A sidebar countdown of the free trial: days left, when it ends, and Add card / Choose plan.
 * Nothing is charged here: your backend ends the trial and charges the card if there is one.
 */
export function TrialStatus(props: TrialStatusProps) {
  const { trial } = props
  const [now] = useState(() => props.now ?? Date.now() / 1000)
  const canManage = true
  const days = trialDays(trial, now)
  const used = `${String(days.used)} of ${String(days.total)} days used`
  const left = `${String(days.left)} ${days.left === 1 ? "day" : "days"} left`

  return (
    <section
      aria-label={`${trial.planName} trial`}
      className="bg-card text-card-foreground grid w-full gap-4 rounded-xl border p-4 text-sm shadow-sm sm:max-w-[288px]"
    >
      <TrialCalendarInkArt className="max-w-full justify-self-center [&_svg]:h-auto [&_svg]:max-w-full" />
      <div className="grid gap-0.5">
        <span className="text-muted-foreground text-[13px]">
          {trial.planName} trial · {trial.workspaceName}
        </span>
        <span className="text-2xl font-semibold tracking-tight">{left}</span>
      </div>
      <div className="grid gap-1.5">
        <Progress value={(days.used / days.total) * 100} aria-label={used} />
        <div className="text-muted-foreground flex justify-between gap-2 text-[13px]">
          <span>{used}</span>
          <span>Ends {formatDate(trial.endsAt, props.locale)}</span>
        </div>
      </div>
      <p className="text-muted-foreground text-[13px]">
        {props.paymentMethod
          ? `Your card •••• ${props.paymentMethod.last4} is on file: ${trial.planName} continues on ${formatDay(trial.endsAt, props.locale)}.`
          : `Add a card now and nothing changes when the trial ends. You won't be charged before ${formatDay(trial.endsAt, props.locale)}.`}
      </p>
      {canManage && (
        <div className="grid gap-2">
          {!props.paymentMethod && (
            <Button type="button" onClick={props.onAddCard}>
              <CreditCardIcon />
              Add card
            </Button>
          )}
          <Button
            type="button"
            variant={props.paymentMethod ? "default" : "outline"}
            onClick={props.onChoosePlan}
          >
            Choose plan
          </Button>
        </div>
      )}
    </section>
  )
}
