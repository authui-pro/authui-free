"use client"

import { useState } from "react"

import { CreditCardIcon, CircleAlertIcon, PlusIcon, LockIcon } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import { formatDate, formatDay, formatMoney } from "../billing-kit/format"
import type { LineItem, PaymentMethod } from "../billing-kit/types"
import { NewCardFields, readCard, type CardDraft, type NewCard } from "./new-card-fields"

// Copyright (c) 2026 AuthUI · payment-failed 1.0.0 · MIT License · https://authui.pro/license

/** The invoice that wasn't paid. Money in cents, times Unix seconds. */
export interface FailedPayment {
  workspaceName: string
  /** "Team": what stops when access is limited. */
  planName: string
  invoice: {
    number: string
    /** Lines before tax: plan, seats, overage. */
    lines: readonly LineItem[]
    /** Tax, e.g. `{ label: "VAT 19% (DE)", amount: 3194 }`. */
    tax?: { label: string; amount: number }
  }
  /** The card that was declined, and why (your backend's code; the provider's text is never shown). */
  card: PaymentMethod
  reason: BillingError
  declinedAt: number
  /** The automatic retries, oldest first. */
  retries: readonly number[]
  /** When the workspace becomes read-only if nothing is paid. */
  limitedAt: number
}

/** How the overdue invoice is paid from the dialog. */
export type PayWith =
  | { kind: "saved"; paymentMethodId: string }
  | { kind: "new"; card: NewCard; makeDefault: boolean }

export interface PaymentFailedProps {
  payment: FailedPayment
  /** Today (Unix seconds); default: the clock. */
  now?: number
  currency?: string
  locale?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  /**
   * Pays the invoice with the chosen card and keeps it for future charges.
   */
  onPay: (method: PayWith) => Promise<void | BillingError> | void
  /** The saved backup card, offered next to a new one. */
  backupCard?: PaymentMethod | null
  /** Countries for the card's billing country (code, name). */
  countries?: readonly { code: string; name: string }[]
  /** Prefill for the new card's fields (e.g. the billing country). */
  defaultValues?: Partial<CardDraft>
}

const ICON_CARD = (
  <CreditCardIcon />
)

/** The invoice total: its lines and tax. */
function totalOf(payment: FailedPayment) {
  const subtotal = payment.invoice.lines.reduce((sum, line) => sum + line.amount, 0)
  return subtotal + (payment.invoice.tax?.amount ?? 0)
}

/**
 * A payment that didn't go through:
 * a dialog to pay the overdue invoice with another card and keep it for future charges.
 * Your backend retries and charges; nothing is deleted while the invoice is open.
 */
export function PaymentFailed(props: PaymentFailedProps) {
  const { payment, currency, locale } = props
  const [now] = useState(() => props.now ?? Date.now() / 1000)
  const canManage = true
  const money = (cents: number) => formatMoney(cents, { currency, locale })
  const total = totalOf(payment)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paid, setPaid] = useState(false)

  async function run(work: () => Promise<void | BillingError> | void) {
    setPending(true)
    setError(null)
    try {
      const result = await work()
      if (result) setError(billingErrorMessage(result))
      else setPaid(true)
    } catch {
      setError(billingErrorMessage({ code: "unknown" }))
    } finally {
      setPending(false)
    }
  }

  return (
    <UpdateAndPay
      {...props}
      now={now}
      canManage={canManage}
      money={money}
      total={total}
      pending={pending}
      error={error}
      paid={paid}
      run={run}
    />
  )
}

/** The dialog: the overdue invoice, the card to pay with, and Save and pay. */
function UpdateAndPay(
  props: PaymentFailedProps & {
    now: number
    canManage: boolean
    money: (cents: number) => string
    total: number
    pending: boolean
    error: string | null
    paid: boolean
    run: (work: () => Promise<void | BillingError> | void) => Promise<void>
  },
) {
  const { payment, money, total, pending, canManage, locale } = props
  const backup = props.backupCard ?? null
  const [choice, setChoice] = useState<"backup" | "new">("new")
  const expiresSoon =
    backup?.expMonth !== undefined &&
    backup.expYear !== undefined &&
    new Date(backup.expYear, backup.expMonth, 1).getTime() / 1000 - props.now < 62 * 86400
  const [makeDefault, setMakeDefault] = useState(true)
  const [draft, setDraft] = useState<CardDraft>({
    number: "",
    expiry: "",
    cvc: "",
    country: props.countries?.[0]?.code ?? "",
    ...props.defaultValues,
  })
  const [invalid, setInvalid] = useState<"number" | "expiry" | "cvc">()

  function pay() {
    if (choice === "backup" && backup) {
      void props.run(() => props.onPay({ kind: "saved", paymentMethodId: backup.id }))
      return
    }
    const read = readCard(draft)
    setInvalid(read.field)
    if (!read.card) return
    const card = read.card
    void props.run(() => props.onPay({ kind: "new", card, makeDefault }))
  }

  const newCard = (
    <div className="grid gap-3">
      <NewCardFields
        draft={draft}
        onChange={(next) => {
          setDraft(next)
          setInvalid(undefined)
        }}
        countries={props.countries ?? []}
        invalid={invalid}
        disabled={pending}
      />
      <div className="flex items-center gap-2">
        <Checkbox
          id="pay-make-default"
          checked={makeDefault}
          onCheckedChange={(checked) => setMakeDefault(checked === true)}
        />
        <Label htmlFor="pay-make-default" className="font-normal">
          Make this the default card
        </Label>
      </div>
    </div>
  )

  return (
    <Dialog open={props.open} onOpenChange={(open) => !pending && props.onOpenChange(open)}>
      <DialogContent className="gap-4 text-sm sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Update payment method</DialogTitle>
          <DialogDescription>
            Pay the overdue invoice and use this card for future charges.
          </DialogDescription>
        </DialogHeader>
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>
            {money(total)} overdue since {formatDay(payment.declinedAt, locale)}
          </AlertTitle>
          <AlertDescription>
            {payment.invoice.number} · •••• {payment.card.last4} was declined · pay by{" "}
            {formatDate(payment.limitedAt, locale)}
          </AlertDescription>
        </Alert>
        {canManage && !props.paid && (
          <>
            {backup ? (
              <RadioGroup
                value={choice}
                onValueChange={(value) => setChoice(value === "backup" ? "backup" : "new")}
                aria-label="Pay with"
                className="grid gap-3"
              >
                <Label
                  htmlFor="pay-backup"
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border p-3 font-normal",
                    choice === "backup" && "bg-muted border-foreground border-2 p-[11px]",
                  )}
                >
                  <RadioGroupItem value="backup" id="pay-backup" />
                  <span className="bg-muted text-muted-foreground grid h-[22px] w-8 flex-none place-items-center rounded border [&_svg]:size-3.5">
                    {ICON_CARD}
                  </span>
                  <span className="grid min-w-0 flex-1 leading-[18px]">
                    <span className="font-medium">
                      {backup.label} •••• {backup.last4}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      Backup
                      {backup.expMonth !== undefined &&
                        backup.expYear !== undefined &&
                        ` · expires ${String(backup.expMonth).padStart(2, "0")}/${String(backup.expYear % 100).padStart(2, "0")}`}
                    </span>
                  </span>
                  {expiresSoon && (
                    <Badge className="rounded-md border-transparent bg-orange-500/12 text-orange-700 dark:text-orange-400">
                      Expires soon
                    </Badge>
                  )}
                </Label>
                <div
                  className={cn(
                    "grid gap-3 rounded-lg border p-3",
                    choice === "new" && "border-foreground border-2 p-[11px]",
                  )}
                >
                  <Label
                    htmlFor="pay-new"
                    className="flex cursor-pointer items-center gap-3 font-normal"
                  >
                    <RadioGroupItem value="new" id="pay-new" />
                    <span className="bg-muted text-muted-foreground grid h-[22px] w-8 flex-none place-items-center rounded border [&_svg]:size-3.5">
                      <PlusIcon />
                    </span>
                    <span className="font-medium">New card</span>
                  </Label>
                  {choice === "new" && newCard}
                </div>
              </RadioGroup>
            ) : (
              newCard
            )}
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs [&_svg]:size-3">
              <LockIcon />
              Card details go straight to the payment provider.
            </p>
          </>
        )}
        {props.error && (
          <p role="alert" className="text-destructive text-[13px]">
            {props.error}
          </p>
        )}
        {props.paid && (
          <p role="status" className="font-medium text-emerald-700 dark:text-emerald-400">
            Paid. {payment.workspaceName} is back to normal.
          </p>
        )}
        {canManage && (
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => props.onOpenChange(false)}
            >
              {props.paid ? "Close" : "Cancel"}
            </Button>
            {!props.paid && (
              <Button type="button" disabled={pending} onClick={pay}>
                {pending
                  ? "Paying…"
                  : choice === "backup"
                    ? `Pay ${money(total)}`
                    : `Save and pay ${money(total)}`}
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
