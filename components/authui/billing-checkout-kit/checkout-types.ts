import type { BillingInterval, LineItem } from "../billing-kit/types"

// Copyright (c) 2026 AuthUI · shared file db63c2ac · MIT License · https://authui.pro/license

/**
 * An order as your backend quotes it (it knows prices, proration, discounts and tax rules): the
 * blocks only show it. Money in cents, times in Unix seconds. Ask for a new quote whenever the
 * seats, the period or the promo code change, and pass null while it is being calculated.
 */
export interface Quote {
  /** The lines before any discount: "10 seats × $15.00", a negative "Unused Pro time" credit. */
  lines: readonly LineItem[]
  /** An applied promo code and what it takes off this charge (positive cents, before tax). */
  discount?: QuoteDiscount
  /** The lines minus the discount, before tax. */
  subtotal: number
  /** Tax on the subtotal, e.g. { label: "VAT 19% (DE)", amount: 2850 }. */
  tax?: { label: string; amount: number }
  /** Due today: subtotal plus tax. */
  total: number
  /** What is charged after today, tax included (and before tax as `subtotal`). */
  recurring?: { amount: number; subtotal?: number; interval: BillingInterval; from: number }
}

/** A promo code on an order: "LAUNCH20", "20% off · 3 months", 3000 off this charge. */
export interface QuoteDiscount {
  code: string
  label: string
  amount: number
}

/** How a block shows tax: its own line, "incl. VAT" under the total, or not at all. */
export type TaxDisplay = "line" | "inclusive" | "none"
