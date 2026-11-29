"use client"

import { Button } from "@/components/ui/button"

import { RequestSentPlaneInkArt } from "../illustrations/request-sent-plane-ink-art"
import { formatDate } from "../billing-kit/format"
import { PricingIcon } from "../billing-pricing-kit/pricing-icon"
import type { SentRequest } from "./contact-types"

// Copyright (c) 2026 AuthUI · contact-sales 1.0.0 · MIT License · https://authui.pro/license

/** The confirmation after the form: what was sent, what happens next, the reference. */
export function RequestSent({
  sent,
  replyTime,
  onBack,
  onBookCall,
  locale,
}: {
  sent: SentRequest
  replyTime: string
  onBack?: () => void
  onBookCall?: () => void
  locale?: string
}) {
  const { request } = sent
  const firstName = request.name?.split(" ")[0]
  const summary = [
    ["Company", request.company],
    ["Company size", request.size],
    ["Phone", request.phone],
    ["Needs", request.needs],
  ].filter((row): row is [string, string] => Boolean(row[1]))
  const actions = Boolean(onBack ?? onBookCall)

  return (
    <section
      aria-labelledby="request-sent-title"
      className="bg-card text-card-foreground grid w-full max-w-[420px] justify-items-center gap-5 rounded-xl border p-6 text-center text-sm shadow-sm sm:p-8"
    >
      <div aria-hidden="true">
        <RequestSentPlaneInkArt className="h-auto max-w-full" />
      </div>
      <div role="status" className="grid gap-1.5">
        <h2 id="request-sent-title" className="text-xl font-semibold tracking-tight">
          Request sent
        </h2>
        <p className="text-muted-foreground">
          {firstName ? `Thanks, ${firstName}. ` : "Thanks. "}We&apos;ll email{" "}
          <b className="text-foreground font-medium">{request.email}</b> within {replyTime}.
        </p>
      </div>
      {summary.length > 0 && (
        <dl className="w-full divide-y rounded-lg border text-left">
          {summary.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 px-3 py-2.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 truncate text-right">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <ol className="grid w-full gap-3 text-left">
        <li className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="bg-primary text-primary-foreground grid size-6 flex-none place-items-center rounded-full"
          >
            <PricingIcon name="check" className="size-3.5" />
          </span>
          <span className="flex-1">Request received</span>
          <span className="text-muted-foreground text-xs">{formatDate(sent.sentAt, locale)}</span>
        </li>
        <li className="flex items-center gap-3" aria-current="step">
          <span
            aria-hidden="true"
            className="border-foreground grid size-6 flex-none place-items-center rounded-full border-2 text-xs font-semibold"
          >
            2
          </span>
          <span className="flex-1">Intro call with our team</span>
          <span className="text-muted-foreground text-xs">this week</span>
        </li>
        <li className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="text-muted-foreground grid size-6 flex-none place-items-center rounded-full border text-xs font-semibold"
          >
            3
          </span>
          <span className="flex-1">Custom quote and contract</span>
        </li>
      </ol>
      {actions && (
        <div className="grid w-full gap-2 sm:grid-cols-2 sm:[&>*:only-child]:col-span-2">
          {onBack && (
            <Button variant="outline" onClick={onBack}>
              Back to pricing
            </Button>
          )}
          {onBookCall && (
            <Button onClick={onBookCall}>
              <PricingIcon name="calendar" className="size-4" />
              Book a call now
            </Button>
          )}
        </div>
      )}
      {sent.reference && (
        <p className="text-muted-foreground text-xs">
          Request <span className="font-mono">{sent.reference}</span>
        </p>
      )}
    </section>
  )
}
