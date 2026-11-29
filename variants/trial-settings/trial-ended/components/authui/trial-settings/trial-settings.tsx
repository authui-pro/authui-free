"use client"

import { useState } from "react"

import { CheckIcon, PauseIcon, ClockIcon, TriangleAlertIcon, PlusIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDate } from "../billing-kit/format"
import type { PaymentMethod } from "../billing-kit/types"
import { TrialArchivedPencilArt } from "../illustrations/trial-archived-pencil-art"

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
  /** After the trial: what is paused now, e.g. "SAML SSO, audit log, 10 seats". */
  pausedFeatures?: string
  onContinueFree?: () => void
  supportHref?: string
}

const DAY = 86400

/** Days of the trial, days used before today, days left. */
function trialDays(trial: Trial, now: number) {
  const total = Math.max(1, Math.round((trial.endsAt - trial.startedAt) / DAY))
  const used = Math.min(total, Math.max(0, Math.floor((now - trial.startedAt) / DAY)))
  return { total, used, left: Math.max(0, Math.ceil((trial.endsAt - now) / DAY)) }
}

/**
 * The trial section of billing settings: days left, the plan after the trial and the card
 * and, after the last day, what was kept and what is paused.
 * Nothing is charged here: your backend ends the trial and charges the card if there is one.
 */
export function TrialSettings(props: TrialSettingsProps) {
  const [now] = useState(() => props.now ?? Date.now() / 1000)
  const canManage = true
  if (now >= props.trial.endsAt) return <TrialEnded {...props} canManage={canManage} />
  return <TrialCard {...props} now={now} canManage={canManage} />
}

/** After the last day: nothing was charged, what is kept, what is paused. */
function TrialEnded(props: TrialSettingsProps & { canManage: boolean }) {
  const { trial, canManage } = props
  const free = props.freePlanName ?? "the free plan"
  return (
    <section
      aria-labelledby="trial-ended-title"
      className="bg-card text-card-foreground grid w-full max-w-[440px] gap-6 rounded-xl border p-8 text-center text-sm shadow-sm"
    >
      <div className="grid justify-items-center gap-2">
        <TrialArchivedPencilArt className="mb-2 max-w-full" />
        <h2 id="trial-ended-title" className="text-xl font-semibold tracking-tight">
          Your {trial.planName} trial has ended
        </h2>
        <p className="text-muted-foreground text-balance">
          The trial ended on {formatDate(trial.endsAt, props.locale)} and nothing was charged.{" "}
          {trial.workspaceName} is now on{" "}
          <span className="text-foreground font-medium">{free}</span>.
        </p>
      </div>
      <ul className="grid gap-3 rounded-lg border p-4 text-left [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:flex-none">
        <li className="flex gap-3">
          <CheckIcon />
          <span className="grid">
            Projects and data are kept
            <span className="text-muted-foreground">Nothing was deleted.</span>
          </span>
        </li>
        <li className="flex gap-3">
          <PauseIcon />
          <span className="grid">
            {trial.planName} features are paused
            {props.pausedFeatures && (
              <span className="text-muted-foreground">{props.pausedFeatures}</span>
            )}
          </span>
        </li>
      </ul>
      {canManage && (
        <div className="grid gap-2">
          <Button type="button" onClick={props.onChoosePlan}>
            Choose a plan
          </Button>
          <Button type="button" variant="outline" onClick={props.onContinueFree}>
            Continue on {free}
          </Button>
        </div>
      )}
      {props.supportHref && (
        <p className="text-muted-foreground">
          Questions?{" "}
          <a href={props.supportHref} className="text-foreground underline underline-offset-4">
            Talk to support
          </a>
        </p>
      )}
    </section>
  )
}

/** The billing-settings card: the track, the plan after the trial, what happens on the last day. */
function TrialCard(props: TrialSettingsProps & { now: number; canManage: boolean }) {
  const { trial, paymentMethod, canManage } = props
  const days = trialDays(trial, props.now)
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
      </div>
      <footer className="flex flex-wrap items-center gap-2 border-t px-6 py-4">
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
