"use client"

import { useId, useState } from "react"

import { InfoIcon } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { OK_BADGE } from "../billing-checkout-kit/checkout-parts"
import { PeriodSwitch } from "../billing-checkout-kit/period-switch"
import type { BillingInterval, Plan } from "../billing-kit/types"
import { PromoField } from "./promo-field"
import type { AppliedPromo, PromoError } from "./promo-types"

// Copyright (c) 2026 AuthUI · promo-code 1.0.0 · MIT License · https://authui.pro/license

export type { AppliedPromo, PromoError, SwitchOffer } from "./promo-types"

export interface PromoCodeProps {
  /** The workspace the code is for: "Example Labs". */
  workspace: string
  plan: Plan
  /** The code on the order now (null: none). Your backend's answer to onApply. */
  applied: AppliedPromo | null
  /** Checks a code (for this period) with your backend; resolve with a PromoError to refuse it. */
  onApply: (code: string, interval: BillingInterval) => Promise<void | PromoError>
  onRemove: () => void
  /** The billing period the order is on (default monthly). */
  interval?: BillingInterval
  onIntervalChange: (interval: BillingInterval) => void
  /** A code to start with (from a link) and its error, if your backend already refused it. */
  defaultCode?: string
  defaultError?: PromoError | null
  currency?: string
  locale?: string
}

const DETAILED = true

/**
 * A promo code card: the field and Apply, checked by your backend; errors say what is wrong and
 * the applied code shows what it does.
 */
export function PromoCode(props: PromoCodeProps) {
  const id = useId()
  const { applied } = props
  const interval: BillingInterval = props.interval ?? "month"
  const [code, setCode] = useState(props.defaultCode ?? "")
  const [error, setError] = useState<PromoError | null>(props.defaultError ?? null)
  const [pending, setPending] = useState(false)

  async function apply(value = code, period = interval) {
    const trimmed = value.trim().toUpperCase()
    if (!trimmed || pending) return
    setPending(true)
    setError(null)
    let result: void | PromoError
    try {
      result = await props.onApply(trimmed, period)
    } catch {
      result = { code: "unknown" }
    }
    setPending(false)
    if (result) setError(result)
    else setCode("")
  }

  const offer = error?.requires

  const field = (
    <PromoField
      id={`${id}-code`}
      code={code}
      onCodeChange={(next) => {
        setCode(next)
        setError(null)
      }}
      onApply={() => void apply()}
      pending={pending}
      error={error}
      detailed={DETAILED}
      warn={Boolean(offer)}
    />
  )

  const offerView = offer && (
    <div className="grid gap-4">
      <Alert className="border-orange-500/30 bg-orange-500/8 text-orange-800 dark:text-orange-300">
        <InfoIcon />
        <AlertTitle>{offer.title}</AlertTitle>
        <AlertDescription className="text-foreground/80">{offer.description}</AlertDescription>
      </Alert>
      <div className="grid gap-3 sm:grid-cols-2">
        {[offer.current, offer.offered].map((side) => (
          <div key={side.label} className="grid gap-0.5 rounded-lg border p-3">
            <span className="text-muted-foreground text-xs">{side.label}</span>
            <span className="font-semibold tabular-nums">{side.price}</span>
            <span className="text-muted-foreground text-xs tabular-nums">{side.detail}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          disabled={pending}
          onClick={() => {
            props.onIntervalChange(offer.interval)
            void apply(code, offer.interval)
          }}
        >
          Switch to {offer.interval === "year" ? "yearly" : "monthly"} and apply
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => {
            setError(null)
            setCode("")
          }}
        >
          Keep {interval === "year" ? "yearly" : "monthly"}
        </Button>
      </div>
      {offer.note && <p className="text-muted-foreground text-xs">{offer.note}</p>}
    </div>
  )

  const appliedView = applied && (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <Badge variant="secondary" className={cn("font-mono", OK_BADGE)}>
        {applied.code}
      </Badge>
      <span className="text-muted-foreground flex-1">{applied.description}</span>
      <Button type="button" variant="link" size="xs" onClick={props.onRemove}>
        Remove
      </Button>
    </div>
  )

  return (
    <section
      aria-label="Promo code"
      className="bg-card text-card-foreground grid w-full max-w-[30rem] gap-4 rounded-xl border p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Promo code</h2>
        <PeriodSwitch value={interval} disabled={pending} onChange={props.onIntervalChange} />
      </div>
      {applied ? appliedView : field}
      {offerView}
    </section>
  )
}
