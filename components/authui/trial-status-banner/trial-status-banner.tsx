"use client"

import { useState } from "react"

import { ClockIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { formatDate } from "../billing-kit/format"
import type { PaymentMethod } from "../billing-kit/types"

// Copyright (c) 2026 AuthUI · trial-status-banner 1.0.0 · MIT License · https://authui.pro/license

/** The workspace's free trial. Times are Unix seconds. */
export interface Trial {
  /** "Team": the plan being tried. */
  planName: string
  workspaceName: string
  startedAt: number
  endsAt: number
}

export interface TrialStatusBannerProps {
  trial: Trial
  /** Today (Unix seconds); default: the clock. */
  now?: number
  /** The card on file; null when none was added (nothing is charged then). */
  paymentMethod?: PaymentMethod | null
  locale?: string
  onAddCard?: () => void
  onChoosePlan?: () => void
  /** Called when the banner is closed; keep it hidden for a while in your app. */
  onDismiss?: () => void
}

const DAY = 86400

/** Days of the trial, days used before today, days left. */
function trialDays(trial: Trial, now: number) {
  const total = Math.max(1, Math.round((trial.endsAt - trial.startedAt) / DAY))
  const used = Math.min(total, Math.max(0, Math.floor((now - trial.startedAt) / DAY)))
  return { total, used, left: Math.max(0, Math.ceil((trial.endsAt - now) / DAY)) }
}

/**
 * A slim banner across the app with the days left of the free trial and Add card / Choose plan.
 * Nothing is charged here: your backend ends the trial and charges the card if there is one.
 */
export function TrialStatusBanner(props: TrialStatusBannerProps) {
  const { trial } = props
  const [now] = useState(() => props.now ?? Date.now() / 1000)
  const canManage = true
  const days = trialDays(trial, now)
  const used = `${String(days.used)} of ${String(days.total)} days used`
  const left = `${String(days.left)} ${days.left === 1 ? "day" : "days"} left`
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null

  return (
    <section
      aria-label={`${trial.planName} trial`}
      className="bg-card text-card-foreground flex w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border px-4 py-2.5 text-sm shadow-sm"
    >
      <span className="text-muted-foreground [&_svg]:size-4">
        <ClockIcon />
      </span>
      <p className="min-w-0 flex-1">
        <span className="font-medium">
          {trial.planName} trial · {left}
        </span>
        <span className="text-muted-foreground">
          {" "}
          · ends {formatDate(trial.endsAt, props.locale)}
          {props.paymentMethod ? "" : ". Add a card to keep it."}
        </span>
      </p>
      <div className="w-24 max-sm:hidden">
        <Progress value={(days.used / days.total) * 100} aria-label={used} />
      </div>
      {canManage && (
        <Button
          type="button"
          size="sm"
          onClick={props.paymentMethod ? props.onChoosePlan : props.onAddCard}
        >
          {props.paymentMethod ? "Choose plan" : "Add card"}
        </Button>
      )}
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Dismiss"
        className="text-muted-foreground"
        onClick={() => {
          setDismissed(true)
          props.onDismiss?.()
        }}
      >
        <XIcon />
      </Button>
    </section>
  )
}
