import type { ReactNode } from "react"

import { LockIcon, CreditCardIcon } from "lucide-react"
import { Input } from "@/components/ui/input"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 07f5bd88 · MIT License · https://authui.pro/license

/** What the card fields hold while typing (formatted text). */
export interface CardDraft {
  number: string
  expiry: string
  cvc: string
}

/** A complete card, as handed to your payment provider's tokenizer (never store it yourself). */
export interface CardInput {
  number: string
  expMonth: number
  expYear: number
  cvc: string
}

export const EMPTY_CARD: CardDraft = { number: "", expiry: "", cvc: "" }

const digits = (text: string) => text.replace(/\D/g, "")

/** "4242424242424242" → "4242 4242 4242 4242" (up to 19 digits). */
const formatNumber = (text: string) =>
  digits(text)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, "$1 ")

/** "0828" → "08 / 28". */
const formatExpiry = (text: string) => {
  const value = digits(text).slice(0, 4)
  return value.length > 2 ? `${value.slice(0, 2)} / ${value.slice(2)}` : value
}

/** The Luhn check every card number passes. */
function luhn(number: string) {
  let sum = 0
  for (let index = 0; index < number.length; index++) {
    let digit = Number(number[number.length - 1 - index])
    if (index % 2 === 1) digit = digit * 2 > 9 ? digit * 2 - 9 : digit * 2
    sum += digit
  }
  return sum % 10 === 0
}

/** The card when every field is complete and plausible, null otherwise. */
export function cardInput(draft: CardDraft, now = new Date()): CardInput | null {
  const number = digits(draft.number)
  const expiry = digits(draft.expiry)
  const cvc = digits(draft.cvc)
  if (number.length < 13 || !luhn(number) || expiry.length !== 4 || cvc.length < 3) return null
  const expMonth = Number(expiry.slice(0, 2))
  const expYear = 2000 + Number(expiry.slice(2))
  const ended =
    expYear < now.getFullYear() || (expYear === now.getFullYear() && expMonth < now.getMonth() + 1)
  if (expMonth < 1 || expMonth > 12 || ended) return null
  return { number, expMonth, expYear, cvc }
}

const LOCK = (
  <LockIcon />
)
const CARD = (
  <CreditCardIcon />
)

/**
 * Our own card fields: the number above expiry and security code, joined into one box, masked as
 * you type. No card-network detection; hand the result of `cardInput` to your provider.
 */
export function CardFields({
  id,
  value,
  onChange,
  invalid = false,
  disabled = false,
}: {
  id: string
  value: CardDraft
  onChange: (card: CardDraft) => void
  invalid?: boolean
  disabled?: boolean
}) {
  const field = "focus-visible:relative focus-visible:z-10 tabular-nums"
  return (
    <div className="grid">
      <div className="relative">
        <span className="text-muted-foreground bg-muted pointer-events-none absolute top-1/2 left-2.5 z-20 grid h-5 w-7 -translate-y-1/2 place-items-center rounded-sm border [&_svg]:size-3.5">
          {CARD}
        </span>
        <Input
          id={id}
          inputMode="numeric"
          autoComplete="cc-number"
          aria-label="Card number"
          aria-invalid={invalid || undefined}
          placeholder="1234 1234 1234 1234"
          disabled={disabled}
          value={value.number}
          onChange={(event) => onChange({ ...value, number: formatNumber(event.target.value) })}
          className={cn("rounded-b-none pl-12", field)}
        />
      </div>
      <div className="grid grid-cols-2">
        <Input
          inputMode="numeric"
          autoComplete="cc-exp"
          aria-label="Expiry date"
          aria-invalid={invalid || undefined}
          placeholder="MM / YY"
          disabled={disabled}
          value={value.expiry}
          onChange={(event) => onChange({ ...value, expiry: formatExpiry(event.target.value) })}
          className={cn("-mt-px rounded-t-none rounded-br-none", field)}
        />
        <div className="relative -mt-px -ml-px">
          <Input
            inputMode="numeric"
            autoComplete="cc-csc"
            aria-label="Security code"
            aria-invalid={invalid || undefined}
            placeholder="CVC"
            disabled={disabled}
            value={value.cvc}
            onChange={(event) =>
              onChange({ ...value, cvc: digits(event.target.value).slice(0, 4) })
            }
            className={cn("rounded-t-none rounded-bl-none pr-9", field)}
          />
          <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 z-20 -translate-y-1/2 [&_svg]:size-4">
            {LOCK}
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * Where your payment provider's secure card field mounts: pass it as `children`. Without one the
 * frame shows what goes there (a placeholder for previews and while you wire it up).
 */
export function ProviderSlot({
  children,
  className,
}: {
  children?: ReactNode
  className?: string
}) {
  if (children) return <div className={cn("rounded-lg border p-3", className)}>{children}</div>
  return (
    <div
      className={cn(
        "text-muted-foreground grid gap-2.5 rounded-lg border border-dashed bg-[repeating-linear-gradient(-45deg,transparent_0_8px,color-mix(in_oklab,var(--muted)_70%,transparent)_8px_16px)] p-3 text-xs",
        className,
      )}
    >
      <span className="flex items-center gap-1.5 font-mono [&_svg]:size-3.5">
        {LOCK}
        payment provider element
      </span>
      <span className="dark:bg-input/30 flex h-9 items-center gap-2 rounded-md border bg-transparent px-3 text-sm [&_svg]:size-4">
        {CARD}
        <span className="flex-1">Card number</span>
        <span>MM / YY · CVC</span>
      </span>
      <span>Your provider&apos;s secure card field mounts here.</span>
    </div>
  )
}
