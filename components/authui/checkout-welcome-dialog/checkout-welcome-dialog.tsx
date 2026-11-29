"use client"

import { useState } from "react"

import { CheckIcon, ReceiptTextIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

import { WelcomeDoorInkArt } from "../illustrations/welcome-door-ink-art"
import { OK_TEXT } from "../billing-checkout-kit/checkout-parts"
import { formatDate } from "../billing-kit/format"
import { formatMoney } from "../billing-kit/format"
import type { SuccessPayment, SuccessPlan } from "../billing-checkout-kit/success-types"

// Copyright (c) 2026 AuthUI · checkout-welcome-dialog 1.0.0 · MIT License · https://authui.pro/license

export type { SuccessPayment, SuccessPlan } from "../billing-checkout-kit/success-types"

export interface CheckoutWelcomeDialogProps {
  /** The workspace that bought: "Example Labs". */
  workspace: string
  plan: SuccessPlan
  payment: SuccessPayment
  /** What the plan turned on, one short line each. */
  features: readonly string[]
  nextCharge?: { date: number; amount: number }
  /** Opens the receipt your backend serves. */
  onDownloadReceipt: () => void
  /** The main way on: "Invite your team". */
  onContinue: () => void
  continueLabel?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  currency?: string
  locale?: string
}

const TAX: string = "none"
const RECEIPT_BUTTON = true
/** A welcome dialog in your app after the payment: what the plan turned on and the receipt. */
export function CheckoutWelcomeDialog(props: CheckoutWelcomeDialogProps) {
  const { workspace, plan, payment } = props
  const money = (cents: number) =>
    formatMoney(cents, { currency: props.currency, locale: props.locale })
  const continueLabel = props.continueLabel ?? "Continue"
  const date = (seconds: number) => formatDate(seconds, props.locale)
  const paid = (
    <span className="tabular-nums">
      {money(payment.amount)}
      {TAX === "inclusive" && payment.tax && (
        <span className="text-muted-foreground ml-2 text-xs font-normal">
          incl. {money(payment.tax.amount)} {payment.tax.label.split(" ")[0]}
        </span>
      )}
    </span>
  )
  const [openState, setOpenState] = useState(true)
  const open = props.open ?? openState
  const setOpen = (next: boolean) => {
    setOpenState(next)
    props.onOpenChange?.(next)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[30rem]">
            <DialogHeader className="items-center text-center">
              <WelcomeDoorInkArt className="max-w-full" />
              <DialogTitle className="text-xl">Welcome to {plan.name}</DialogTitle>
              <DialogDescription>
                Payment received. These are now on for {workspace}:
              </DialogDescription>
            </DialogHeader>
            <ul className="grid gap-2 text-sm sm:grid-cols-2">
              {props.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <CheckIcon className={cn("size-4 flex-none", OK_TEXT)} />
                  {feature}
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground flex flex-wrap justify-center gap-x-4 gap-y-1 border-t pt-3 text-xs">
              <span>
                Receipt <span className="text-foreground font-mono">{payment.invoiceNumber}</span>
              </span>
              <span>
                <span className="text-foreground font-medium">{paid}</span> paid
              </span>
              {props.nextCharge && (
                <span>
                  Next charge{" "}
                  <span className="text-foreground font-medium">{date(props.nextCharge.date)}</span>
                </span>
              )}
            </p>
            <DialogFooter className={cn("sm:grid", RECEIPT_BUTTON && "sm:grid-cols-2")}>
              <Button type="button" variant="outline" onClick={props.onDownloadReceipt}>
                <ReceiptTextIcon />
                View receipt
              </Button>
              <Button type="button" onClick={props.onContinue}>
                {continueLabel}
              </Button>
            </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
