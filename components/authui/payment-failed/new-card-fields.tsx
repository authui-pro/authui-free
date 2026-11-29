"use client"

import { CreditCardIcon, ChevronDownIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

// Copyright (c) 2026 AuthUI · payment-failed 1.0.0 · MIT License · https://authui.pro/license

/** What our own card fields hold. Send it to your payment provider; never store the number. */
export interface NewCard {
  number: string
  expMonth: number
  expYear: number
  cvc: string
  country: string
}

export interface CardDraft {
  number: string
  expiry: string
  cvc: string
  country: string
}

/** "4000000000000077" → "4000 0000 0000 0077" (digits only, up to 19). */
export const maskNumber = (value: string) =>
  value
    .replace(/\D/g, "")
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, "$1 ")

/** "0329" → "03 / 29". */
export const maskExpiry = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits
}

/** The draft as a card, or the field that is wrong. */
export function readCard(
  draft: CardDraft,
  now = new Date(),
): { card: NewCard; field?: never } | { card?: never; field: "number" | "expiry" | "cvc" } {
  const number = draft.number.replace(/\D/g, "")
  if (number.length < 13) return { field: "number" }
  const [month = "", year = ""] = draft.expiry.split("/").map((part) => part.trim())
  const expMonth = Number(month)
  const expYear = 2000 + Number(year)
  const ends = new Date(expYear, expMonth, 1)
  if (!(expMonth >= 1 && expMonth <= 12) || year.length !== 2 || ends <= now)
    return { field: "expiry" }
  if (!/^\d{3,4}$/.test(draft.cvc)) return { field: "cvc" }
  return { card: { number, expMonth, expYear, cvc: draft.cvc, country: draft.country } }
}

/** Card number, expiry, CVC and country, masked as you type; no brand detection. */
export function NewCardFields({
  draft,
  onChange,
  countries,
  invalid,
  disabled,
}: {
  draft: CardDraft
  onChange: (draft: CardDraft) => void
  countries: readonly { code: string; name: string }[]
  invalid?: "number" | "expiry" | "cvc"
  disabled?: boolean
}) {
  const country = countries.find((item) => item.code === draft.country)
  return (
    <div className="grid gap-3">
      <div className="grid gap-2">
        <Label htmlFor="new-card-number">Card number</Label>
        <div className="relative">
          <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 [&_svg]:size-4">
            <CreditCardIcon />
          </span>
          <Input
            id="new-card-number"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 1234 1234 1234"
            className="pl-9 tabular-nums"
            value={draft.number}
            disabled={disabled}
            aria-invalid={invalid === "number" || undefined}
            onChange={(event) => onChange({ ...draft, number: maskNumber(event.target.value) })}
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="grid gap-2">
          <Label htmlFor="new-card-expiry">Expiry</Label>
          <Input
            id="new-card-expiry"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM / YY"
            className="tabular-nums"
            value={draft.expiry}
            disabled={disabled}
            aria-invalid={invalid === "expiry" || undefined}
            onChange={(event) => onChange({ ...draft, expiry: maskExpiry(event.target.value) })}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="new-card-cvc">CVC</Label>
          <Input
            id="new-card-cvc"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="CVC"
            className="tabular-nums"
            value={draft.cvc}
            disabled={disabled}
            aria-invalid={invalid === "cvc" || undefined}
            onChange={(event) =>
              onChange({ ...draft, cvc: event.target.value.replace(/\D/g, "").slice(0, 4) })
            }
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="new-card-country">Country</Label>
          <DropdownMenu>
            <DropdownMenuTrigger
              id="new-card-country"
              disabled={disabled}
              className="border-input flex h-9 w-full items-center justify-between gap-2 rounded-md border bg-transparent px-3 text-left text-sm shadow-xs disabled:opacity-50"
            >
              <span className="truncate">{country?.name ?? "Country"}</span>
              <span className="text-muted-foreground [&_svg]:size-4">
                <ChevronDownIcon />
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-64 w-48 overflow-y-auto">
              <DropdownMenuRadioGroup
                value={draft.country}
                onValueChange={(code) => onChange({ ...draft, country: code })}
              >
                {countries.map((item) => (
                  <DropdownMenuRadioItem key={item.code} value={item.code}>
                    {item.name}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {invalid && (
        <p role="alert" className="text-destructive text-[13px]">
          {invalid === "number"
            ? "Enter the full card number."
            : invalid === "expiry"
              ? "Enter an expiry date in the future, as MM / YY."
              : "Enter the 3 or 4 digits on the back of the card."}
        </p>
      )}
    </div>
  )
}
