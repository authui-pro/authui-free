"use client"

import { useId, useState } from "react"

import { SparklesIcon, Loader2Icon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { TrialStartedNotice } from "../billing-checkout-kit/trial-notice"
import { type BillingError, billingErrorMessage } from "../billing-kit/billing-error"
import { formatDate, formatDay } from "../billing-kit/format"

// Copyright (c) 2026 AuthUI · trial-banner 1.0.0 · MIT License · https://authui.pro/license

export { TrialStartedNotice } from "../billing-checkout-kit/trial-notice"

export interface TrialBannerProps {
  /** The workspace that would try: "Example Labs". */
  workspace: string
  /** The plan's name: "Team". */
  plan: string
  trialDays: number
  /** When the trial would end and when the reminder goes out (Unix seconds), for the toast. */
  trialEnd: number
  reminderAt: number
  /** The toast's next step (none: no button). */
  onInviteTeam?: () => void
  /** One line under the title (default: no card needed). */
  description?: string
  /** A Compare plans button (none: no button). */
  onComparePlans?: () => void
  /** Starts the trial with your backend; resolve with a BillingError when it fails. */
  onStart: () => Promise<void | BillingError>
  /** Hides the banner (remember it on your side). */
  onDismiss: () => void
  locale?: string
}

/** A banner inside your app that offers a free trial, then a toast once it has started. */
export function TrialBanner(props: TrialBannerProps) {
  const id = useId()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<BillingError | null>(null)
  const [started, setStarted] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  async function start() {
    if (pending) return
    setPending(true)
    setError(null)
    let result: void | BillingError
    try {
      result = await props.onStart()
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
        plan={props.plan}
        ends={formatDate(props.trialEnd, props.locale)}
        remind={formatDay(props.reminderAt, props.locale)}
        onInviteTeam={props.onInviteTeam}
      />
    )
  if (dismissed) return null
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="bg-card text-card-foreground flex w-full max-w-[45rem] flex-col gap-4 rounded-xl border bg-linear-to-r from-blue-500/8 to-transparent p-4 sm:flex-row sm:items-center"
    >
      <span className="grid size-10 flex-none place-items-center rounded-lg bg-blue-600 text-white dark:bg-blue-500 [&_svg]:size-5">
        <SparklesIcon />
      </span>
      <div className="grid min-w-0 flex-1 gap-0.5">
        <h2 id={`${id}-title`} className="text-sm font-semibold">
          Try {props.plan} free for {props.trialDays} days
        </h2>
        <p className="text-muted-foreground text-sm">
          {props.description ?? `${props.plan} for ${props.workspace}. No card needed.`}
        </p>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {billingErrorMessage(error)}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {props.onComparePlans && (
          <Button type="button" variant="outline" onClick={props.onComparePlans}>
            Compare plans
          </Button>
        )}
        <Button type="button" disabled={pending} onClick={() => void start()}>
          {pending && (
            <Loader2Icon className="animate-spin" />
          )}
          Start trial
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Dismiss"
          onClick={() => {
            setDismissed(true)
            props.onDismiss()
          }}
        >
          <XIcon />
        </Button>
      </div>
    </section>
  )
}
