"use client"

import { useState, type ReactNode } from "react"

import { LockIcon, ChartLineIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import { formatPrice } from "../billing-kit/format"

// Copyright (c) 2026 AuthUI · feature-gate 1.0.0 · MIT License · https://authui.pro/license

/** The locked feature: its name (the section title), a one-line pitch and what it does. */
export interface LockedFeature {
  name: string
  title: string
  description: string
}

export interface FeatureGateProps {
  workspaceName: string
  /** The plan today, e.g. "Hobby". */
  currentPlanName: string
  /** The plan that opens the feature, e.g. "Pro". */
  planName: string
  feature: LockedFeature
  /** A preview of the locked feature (sample data), shown blurred behind the prompt. */
  children?: ReactNode
  /** The feature's icon in the circle; default: a chart. */
  icon?: ReactNode
  /** Open the pitch dialog at once (e.g. the first visit); otherwise it opens from Unlock. */
  defaultOpen?: boolean
  /** The plan's monthly price in cents, for "keep Pro ($20 / month)". */
  monthlyPrice: number
  trialDays?: number
  /** Starts the free trial (no card). Resolve with an error to show it. */
  onStartTrial: () => Promise<void | BillingError> | void
  onSeePlans: () => void
  currency?: string
  locale?: string
}

/**
 * A locked feature behind a blurred preview of itself, with one way in
 * (a free trial, no card)
 * and a plain way out. Nothing is charged here: your backend starts the trial or the upgrade.
 */
export function FeatureGate(props: FeatureGateProps) {
  const canManage = true
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [open, setOpen] = useState(props.defaultOpen ?? false)
  const days = props.trialDays ?? 14
  const price = formatPrice(props.monthlyPrice, "month", {
    currency: props.currency,
    locale: props.locale,
  })

  const doneText = `Your ${props.planName} trial has started.`

  async function act() {
    setPending(true)
    setError(null)
    try {
      const result = await props.onStartTrial()
      if (result) setError(billingErrorMessage(result))
      else setDone(true)
    } catch {
      setError(billingErrorMessage({ code: "unknown" }))
    } finally {
      setPending(false)
    }
  }

  return (
    <section
      aria-labelledby="feature-gate-title"
      className="bg-card text-card-foreground w-full max-w-[720px] overflow-hidden rounded-xl border text-sm shadow-sm"
    >
      <header className="flex items-start justify-between gap-4 p-6">
        <div className="grid min-w-0 gap-1.5">
          <h2 id="feature-gate-title" className="text-base leading-none font-semibold">
            {props.feature.name}
          </h2>
          <p className="text-muted-foreground">
            {props.workspaceName} · {props.currentPlanName}
          </p>
        </div>
        <Badge variant="secondary" className="rounded-md">
          <LockIcon />
          {props.planName}
        </Badge>
      </header>
      <div className="grid px-6 pb-6 *:col-start-1 *:row-start-1">
        <div
          aria-hidden="true"
          inert
          className="pointer-events-none self-center blur-[6px] select-none max-sm:hidden"
        >
          {props.children}
        </div>
        <div className="grid place-items-center p-4">
          <Button type="button" variant="outline" onClick={() => setOpen(true)}>
            <LockIcon />
            Unlock {props.feature.name.toLowerCase()}
          </Button>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-4 text-center text-sm sm:max-w-sm">
          <span
            aria-hidden="true"
            className="bg-muted grid size-11 place-items-center justify-self-center rounded-full border [&_svg]:size-5"
          >
            {props.icon ?? (
              <ChartLineIcon />
            )}
          </span>
          <DialogHeader className="sm:text-center">
            <DialogTitle>{props.feature.title}</DialogTitle>
            <DialogDescription>{props.feature.description}</DialogDescription>
          </DialogHeader>
          {error && (
            <p role="alert" className="text-destructive text-[13px]">
              {error}
            </p>
          )}
          {done && (
            <p role="status" className="text-muted-foreground text-[13px]">
              {doneText}
            </p>
          )}
          <p className="text-muted-foreground text-xs">
            No card needed. After {days} days, add a card to keep {props.planName} ({price}) or stay
            on {props.currentPlanName}.
          </p>
          {canManage && !done && (
            <DialogFooter className="sm:justify-center">
              <Button
                type="button"
                variant="outline"
                className="max-sm:order-2 max-sm:w-full"
                onClick={props.onSeePlans}
              >
                See plans
              </Button>
              <Button
                type="button"
                className="max-sm:w-full"
                disabled={pending}
                onClick={() => void act()}
              >
                {pending ? "Starting…" : `Start ${String(days)}-day free trial`}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
