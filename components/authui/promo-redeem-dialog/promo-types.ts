import type { BillingError } from "../billing-kit/billing-error"
import type { BillingInterval } from "../billing-kit/types"

// Copyright (c) 2026 AuthUI · promo-redeem-dialog 1.0.0 · MIT License · https://authui.pro/license

/** An applied code as your backend describes it. Money in cents (tax as you show it), Unix seconds. */
export interface AppliedPromo {
  code: string
  /** "20% off for 3 months". */
  description: string
  /** "20%" or "$10.00": the headline of the discount. */
  amountLabel: string
  /** What it takes off each charge. */
  amountOff: number
  /** When it started and when it stops (null: forever). */
  starts: number
  ends: number | null
  /** The next charge with the code, and without it. */
  nextCharge?: { date: number; amount: number; regular: number }
}

/** Two prices side by side when a code needs another billing period. */
export interface SwitchOffer {
  interval: BillingInterval
  /** "ANNUAL50 only works with yearly billing". */
  title: string
  description: string
  current: { label: string; price: string; detail: string }
  offered: { label: string; price: string; detail: string }
  /** A footnote, e.g. "Prices for 10 seats, before VAT." */
  note?: string
}

/** Why a code was refused: a BillingError, a likely meant code, or the period it needs. */
export interface PromoError extends BillingError {
  /** The code the buyer probably meant ("LAUNCH20" for "LAUNCH2O"). */
  suggestion?: string
  /** The code works on another billing period. */
  requires?: SwitchOffer
}
