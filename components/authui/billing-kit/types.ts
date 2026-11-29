/**
 * The shapes the Billing & plans blocks take from your backend. Money is in cents, times are Unix
 * seconds. Map your provider's objects onto these; the blocks never call a provider themselves.
 */

// Copyright (c) 2026 AuthUI · shared file 12acc0a1 · MIT License · https://authui.pro/license

export type BillingInterval = "month" | "year"

/** A plan as the pricing and plan blocks show it. `price` null = custom (Talk to sales). */
export interface Plan {
  id: string
  name: string
  description?: string
  /** Price per period in cents (per seat when `perSeat`); null when the plan has no self-serve price. */
  price: Record<BillingInterval, number | null>
  perSeat?: boolean
  minSeats?: number
  /** What the plan includes, one short line each. */
  features: readonly string[]
  /** Marked "Most popular" in pricing tables. */
  recommended?: boolean
}

/** One line of an invoice or an order: "Team · 10 seats × $15.00". Negative = discount or credit. */
export interface LineItem {
  id: string
  label: string
  detail?: string
  amount: number
}

export type InvoiceStatus = "paid" | "open" | "failed" | "refunded" | "void"

export interface Invoice {
  id: string
  number: string
  /** Issue date. */
  date: number
  /** Total in cents, tax included. */
  total: number
  status: InvoiceStatus
  lines?: readonly LineItem[]
  /** Tax in cents and its label, e.g. "VAT 19% (DE)". */
  tax?: { label: string; amount: number }
  /** A link to the PDF your backend serves. */
  pdfUrl?: string
}

export interface PaymentMethod {
  id: string
  kind: "card" | "bank" | "other"
  /** What the list shows before the last four digits, e.g. "Card". */
  label: string
  last4: string
  /** Expiry as month 1–12 and four-digit year (cards). */
  expMonth?: number
  expYear?: number
  isDefault?: boolean
  isBackup?: boolean
}

/** A metered quota: API requests, storage, build minutes. */
export interface UsageMetric {
  id: string
  label: string
  used: number
  limit: number
  /** Shown after numbers, e.g. "GB"; omit for plain counts. */
  unit?: string
}

/** The workspace's current subscription. */
export interface Subscription {
  planId: string
  interval: BillingInterval
  seats?: number
  status: "active" | "trialing" | "past_due" | "canceled" | "paused"
  /** When the current period ends (renews, or access ends when canceled). */
  periodEnd: number
  /** When the trial ends, while trialing. */
  trialEnd?: number
}
