import type { BillingInterval, LineItem } from "../billing-kit/types"

// Copyright (c) 2026 AuthUI · shared file 543695a7 · MIT License · https://authui.pro/license

/** The payment that just went through, as your backend records it. Cents, Unix seconds. */
export interface SuccessPayment {
  /** What was paid, tax included. */
  amount: number
  tax?: { label: string; amount: number }
  /** The receipt's lines before tax ("Team · 10 seats × $15.00"). */
  lines?: readonly LineItem[]
  paidAt: number
  /** The card's last four digits. */
  last4?: string
  /** "INV-2026-0145". */
  invoiceNumber: string
}

/** What was bought. */
export interface SuccessPlan {
  name: string
  interval: BillingInterval
  seats?: number
  /** Seats in use today ("10 seats paid, 1 in use"). */
  seatsUsed?: number
}

/** One first step after buying: invite the team, connect a domain, create an API key. */
export interface FirstStep {
  id: string
  icon: "invite" | "domain" | "key" | "sso"
  title: string
  description: string
  /** The button in the checklist ("Invite"). */
  action: string
  done?: boolean
  onSelect: () => void
}
