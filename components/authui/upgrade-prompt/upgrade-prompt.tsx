"use client"

import { useState } from "react"

import { CheckIcon } from "lucide-react"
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import { formatDate } from "../billing-kit/format"
import { formatMoney } from "../billing-kit/format"
import { formatPrice } from "../billing-kit/format"
import type { BillingInterval, LineItem } from "../billing-kit/types"
import { UpgradeLiftIsoArt } from "../illustrations/upgrade-lift-iso-art"

// Copyright (c) 2026 AuthUI · upgrade-prompt 1.0.0 · MIT License · https://authui.pro/license

/** Tax as your backend computed it, e.g. `{ label: "VAT 19% (DE)", amount: 380 }`. */
export interface TaxLine {
  label: string
  amount: number
}

/** What the upgrade costs today, as your backend quotes it. Money in cents, times Unix seconds. */
export interface UpgradeQuote {
  /** Lines charged today before tax; a credit for unused time is a negative line. */
  lines: readonly LineItem[]
  tax?: TaxLine
  /** The regular charge after today, tax included, and when it is next made. */
  next?: { amount: number; date: number }
}

export interface UpgradeRequest {
  interval: BillingInterval
}

export interface UpgradePromptProps {
  workspaceName: string
  /** The plan today, e.g. "Hobby". */
  currentPlanName: string
  /** The plan offered, e.g. "Pro". */
  planName: string
  /** The offered plan's price per period, in cents. */
  price: Partial<Record<BillingInterval, number>>
  /** What the plan adds: "Unlimited projects" with "Hobby: 3" under it. */
  benefits: readonly { label: string; detail?: string }[]
  /** Today's charge per billing period. */
  quotes: Partial<Record<BillingInterval, UpgradeQuote>>
  /** Upgrades and pays today's amount. Resolve with an error to show it. */
  onUpgrade: (request: UpgradeRequest) => Promise<void | BillingError> | void
  onCancel?: () => void
  open: boolean
  onOpenChange: (open: boolean) => void
  currency?: string
  locale?: string
}

const TAX = "line" as "line" | "inclusive" | "none"

const START = "month" as BillingInterval

/**
 * Asks for an upgrade where the need shows up: the next plan's benefits and an honest due-today
 * total, with a plain way out. Nothing is charged here: your backend quotes and upgrades.
 */
export function UpgradePrompt(props: UpgradePromptProps) {
  const money = (cents: number) =>
    formatMoney(cents, { currency: props.currency, locale: props.locale })
  const canManage = true
  const [period, setPeriod] = useState<BillingInterval>(START)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const priceText = formatPrice(props.price[period] ?? props.price.month ?? 0, period, {
    currency: props.currency,
    locale: props.locale,
  })

  const quote = props.quotes[period]
  const subtotal = quote?.lines.reduce((sum, line) => sum + line.amount, 0) ?? 0
  const tax = TAX === "none" ? undefined : quote?.tax
  const total = subtotal + (tax?.amount ?? 0)

  async function act() {
    setPending(true)
    setError(null)
    try {
      const result = await props.onUpgrade({ interval: period })
      if (result) setError(billingErrorMessage(result))
      else setDone(true)
    } catch {
      setError(billingErrorMessage({ code: "unknown" }))
    } finally {
      setPending(false)
    }
  }

  const primary = `Pay ${money(total)} and upgrade`

  const title = `Upgrade ${props.workspaceName} to ${props.planName}`
  const description = `Everything in ${props.currentPlanName}, with room to grow.`

  const art = (
    <div className="bg-muted/50 grid place-items-center rounded-lg pt-2">
      <UpgradeLiftIsoArt className="max-w-full max-sm:[&_svg]:h-auto max-sm:[&_svg]:w-40" />
    </div>
  )

  const body = (
    <div className="grid gap-4">
      <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {props.benefits.map((benefit) => (
          <li key={benefit.label} className="flex gap-2.5">
            <span className="mt-0.5 text-emerald-700 dark:text-emerald-400 [&_svg]:size-4">
              <CheckIcon />
            </span>
            <span className="grid">
              {benefit.label}
              {benefit.detail && (
                <span className="text-muted-foreground text-xs">{benefit.detail}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={period}
          onValueChange={(value) => setPeriod(value === "year" ? "year" : "month")}
        >
          <TabsList>
            <TabsTrigger value="month">Monthly</TabsTrigger>
            <TabsTrigger value="year">
              Yearly
              {props.price.month !== undefined && props.price.year !== undefined && (
                <Badge className="rounded-md border-transparent bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
                  Save {Math.round((1 - props.price.year / (props.price.month * 12)) * 100)}%
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <span className="text-muted-foreground">
          <span className="text-foreground text-lg font-semibold tabular-nums">
            {priceText.split(" / ")[0]}
          </span>{" "}
          / {priceText.split(" / ").slice(1).join(" / ")}
        </span>
      </div>
      {canManage && quote && (
        <div className="grid gap-2.5">
          <dl className="bg-muted/50 grid gap-2.5 rounded-lg p-3 text-[13px]">
            {quote.lines.map((line) => (
              <div key={line.id} className="flex items-baseline justify-between gap-4">
                <dt className="text-muted-foreground">
                  {line.label}
                  {line.detail && ` · ${line.detail}`}
                </dt>
                <dd
                  className={
                    line.amount < 0
                      ? "text-emerald-700 tabular-nums dark:text-emerald-400"
                      : "tabular-nums"
                  }
                >
                  {money(line.amount)}
                </dd>
              </div>
            ))}
            {TAX === "line" && tax && quote.lines.length > 1 && (
              <div className="flex justify-between gap-4 border-t pt-2.5">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{money(subtotal)}</dd>
              </div>
            )}
            {TAX === "line" && tax && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{tax.label}</dt>
                <dd className="tabular-nums">{money(tax.amount)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4 border-t pt-2.5 font-semibold">
              <dt>
                Due today
                {TAX === "inclusive" && tax && (
                  <span className="text-muted-foreground font-normal">
                    {" "}
                    · incl. {tax.label} {money(tax.amount)}
                  </span>
                )}
              </dt>
              <dd className="tabular-nums">{money(total)}</dd>
            </div>
            {quote.next && (
              <div className="text-muted-foreground">
                Then {money(quote.next.amount)} on {formatDate(quote.next.date, props.locale)} and{" "}
                {period === "year" ? "yearly" : "monthly"} after. Cancel anytime.
              </div>
            )}
          </dl>
        </div>
      )}
    </div>
  )

  const doneText = `${props.workspaceName} is now on ${props.planName}.`

  const footer = (
    <>
      {error && (
        <p role="alert" className="text-destructive text-[13px] sm:mr-auto">
          {error}
        </p>
      )}
      {done && (
        <p role="status" className="text-muted-foreground text-[13px] sm:mr-auto">
          {doneText}
        </p>
      )}
      {canManage && !done && (
        <>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            className="max-sm:order-2 max-sm:w-full"
            onClick={() => {
              props.onCancel?.()
              props.onOpenChange(false)
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="max-sm:w-full"
            disabled={pending}
            onClick={() => void act()}
          >
            {pending ? "Working…" : primary}
          </Button>
        </>
      )}
    </>
  )

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="gap-5 text-sm sm:max-w-[480px]">
        {art}
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {body}
        <DialogFooter className="items-center">{footer}</DialogFooter>
      </DialogContent>
    </Dialog>
  )

}
