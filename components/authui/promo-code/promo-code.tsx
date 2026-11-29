"use client"

import { useId, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { OK_BADGE } from "../billing-checkout-kit/checkout-parts"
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

  const offer = undefined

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
      </div>
      {applied ? appliedView : field}
    </section>
  )
}
