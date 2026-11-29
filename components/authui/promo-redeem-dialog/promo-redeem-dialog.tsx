"use client"

import { useId, useState } from "react"

import { TagIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { GiftBoxIsoArt } from "../illustrations/gift-box-iso-art"
import { formatMoney } from "../billing-kit/format"
import type { BillingInterval, Plan } from "../billing-kit/types"
import { AppliedDetails } from "./promo-applied"
import { PromoField } from "./promo-field"
import type { AppliedPromo, PromoError } from "./promo-types"

// Copyright (c) 2026 AuthUI · promo-redeem-dialog 1.0.0 · MIT License · https://authui.pro/license

export type { AppliedPromo, PromoError } from "./promo-types"

export interface PromoRedeemDialogProps {
  /** The workspace the code is for: "Example Labs". */
  workspace: string
  plan: Plan
  /** The code on the subscription now (null: none). Your backend's answer to onApply. */
  applied: AppliedPromo | null
  /** Checks a code (for this period) with your backend; resolve with a PromoError to refuse it. */
  onApply: (code: string, interval: BillingInterval) => Promise<void | PromoError>
  onRemove: () => void
  /** The billing period the subscription is on (default monthly). */
  interval?: BillingInterval
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** A code to start with (from a link) and its error, if your backend already refused it. */
  defaultCode?: string
  defaultError?: PromoError | null
  currency?: string
  locale?: string
}

const TAX: string = "inclusive"
const DETAILED = true

/**
 * A "Redeem a code" button and its dialog: the code field checked by your backend, errors that
 * say what is wrong, and the code on the subscription once it applies.
 */
export function PromoRedeemDialog(props: PromoRedeemDialogProps) {
  const id = useId()
  const { applied } = props
  const money = (cents: number) =>
    formatMoney(cents, { currency: props.currency, locale: props.locale })
  const interval: BillingInterval = props.interval ?? "month"
  const [code, setCode] = useState(props.defaultCode ?? "")
  const [error, setError] = useState<PromoError | null>(props.defaultError ?? null)
  const [pending, setPending] = useState(false)
  const [openState, setOpenState] = useState(false)
  const open = props.open ?? openState
  const setOpen = (next: boolean) => {
    setOpenState(next)
    props.onOpenChange?.(next)
  }

  async function apply() {
    const trimmed = code.trim().toUpperCase()
    if (!trimmed || pending) return
    setPending(true)
    setError(null)
    let result: void | PromoError
    try {
      result = await props.onApply(trimmed, interval)
    } catch {
      result = { code: "unknown" }
    }
    setPending(false)
    if (result) setError(result)
    else setCode("")
  }

  const taxNote =
    TAX === "inclusive" ? "Charges include VAT. " : TAX === "line" ? "Charges are before VAT. " : ""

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
    />
  )

  const header = (
    <DialogHeader>
      <DialogTitle>Redeem a code</DialogTitle>
      <DialogDescription>
        A promo code for {props.plan.name} on {props.workspace}.
      </DialogDescription>
    </DialogHeader>
  )

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        <TagIcon />
        Redeem a code
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[30rem]">
          {applied ? (
            <>
              <DialogHeader className="items-center text-center">
                <GiftBoxIsoArt className="max-w-full" />
                <DialogTitle>{applied.code} applied</DialogTitle>
                <DialogDescription>
                  {applied.description} on {props.plan.name} for {props.workspace}.
                </DialogDescription>
              </DialogHeader>
              <AppliedDetails promo={applied} money={money} locale={props.locale} per={interval} />
              <p className="text-muted-foreground text-xs">
                {taxNote}
                {applied.nextCharge &&
                  applied.ends &&
                  `After the offer the price goes back to ${money(applied.nextCharge.regular)} a ${interval}.`}
              </p>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={props.onRemove}>
                  Remove code
                </Button>
                <Button type="button" onClick={() => setOpen(false)}>
                  Done
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              {header}
              {field}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
