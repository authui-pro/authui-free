import type { BillingInterval, Plan } from "../billing-kit/types"

// Copyright (c) 2026 AuthUI · shared file 2a6dd297 · MIT License · https://authui.pro/license

/**
 * A plan as the pricing blocks show it: the shared `Plan` plus the short lines each layout needs.
 * Edit `PLANS` to your own plans (or pass `plans` to a block); prices are in cents, without tax.
 */
export interface PricingPlan extends Plan {
  description: string
  /** One line under the name in compact rows: "1 member · 50,000 requests / month". */
  summary: string
  /** Shorter still, for small cards: "Roles, SAML SSO, 100,000 requests". */
  short?: string
  /** Who it is for, in plan rows: "For one builder", "For 51+ people". */
  audience?: string
  /** Limit chips in plan rows: "1 member", "50k req", "10 GB". */
  limits: readonly string[]
  /** What the plan adds, shown when it is picked in a plan list. */
  details?: readonly string[]
  /** Most members the plan allows (Hobby and Pro: 1); none = no limit. */
  members?: number
}

/** The plans of the demo product. A plan with `price` null is sold by your team (Talk to sales). */
export const PLANS: readonly PricingPlan[] = [
  {
    id: "hobby",
    name: "Hobby",
    description: "Room to try things.",
    summary: "1 member · 3 projects",
    audience: "For side projects",
    price: { month: 0, year: 0 },
    members: 1,
    features: ["1 member", "3 projects", "10,000 API requests / month", "1 GB storage"],
    limits: ["1 member", "10k req", "1 GB"],
  },
  {
    id: "pro",
    name: "Pro",
    description: "More room for one builder.",
    summary: "1 member · 50,000 requests / month",
    audience: "For one builder",
    price: { month: 2000, year: 19200 },
    members: 1,
    features: [
      "1 member",
      "Unlimited projects",
      "50,000 API requests / month",
      "10 GB storage, custom domain",
    ],
    limits: ["1 member", "50k req", "10 GB"],
  },
  {
    id: "team",
    name: "Team",
    description: "Shared workspace for your team.",
    summary: "Min 3 seats · 100,000 requests / month",
    short: "Roles, SAML SSO, 100,000 requests",
    audience: "For growing teams",
    price: { month: 1500, year: 14400 },
    perSeat: true,
    minSeats: 3,
    recommended: true,
    features: [
      "Unlimited projects",
      "100,000 API requests / month",
      "Roles and permissions",
      "SAML SSO, audit log",
    ],
    details: [
      "50 GB storage",
      "Roles and permissions",
      "SAML SSO",
      "Email support, 1 business day",
    ],
    limits: ["100k req", "50 GB"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Security, control and support for larger teams.",
    summary: "SCIM, enforced SSO, 99.9% SLA and invoice billing",
    short: "SCIM, SLA · we'll contact you",
    audience: "For 51+ people",
    price: { month: null, year: null },
    features: [
      "SCIM provisioning and enforced SSO",
      "99.9% SLA and a security review",
      "Audit log for 1 year, with export",
      "Invoice billing and volume pricing",
    ],
    limits: ["SCIM", "SLA", "Invoice billing"],
  },
]

/** How a block shows tax: a "VAT 19% (DE)" line and "+ VAT", prices incl. tax, or not at all. */
export type TaxDisplay = "line" | "inclusive" | "none"

/** The tax your backend charges: its label on invoices and its rate (0.19 = 19%). */
export interface TaxRate {
  label: string
  rate: number
}

export const DEFAULT_TAX: TaxRate = { label: "VAT 19% (DE)", rate: 0.19 }

/** The tax on an amount, rounded to the cent. */
export function taxOf(cents: number, tax: TaxRate): number {
  return Math.round(cents * tax.rate)
}

/** A price as shown: with the tax added when prices are shown incl. tax. */
export function shown(cents: number, display: TaxDisplay, tax: TaxRate): number {
  return display === "inclusive" ? cents + taxOf(cents, tax) : cents
}

/** The plan's price for a period (per seat when `perSeat`); null when it has none. */
export function priceOf(plan: Plan, interval: BillingInterval): number | null {
  return plan.price[interval]
}

/** The biggest yearly saving among the plans, in whole percent ("Save 20%"); 0 when none. */
export function yearlySaving(plans: readonly Plan[]): number {
  let best = 0
  for (const plan of plans) {
    const month = plan.price.month
    const year = plan.price.year
    if (month && year) best = Math.max(best, Math.round((1 - year / (month * 12)) * 100))
  }
  return best
}

/** Seats to charge for a plan: at least its minimum, 1 when it is not per seat. */
export function seatsFor(plan: Plan, seats: number): number {
  return plan.perSeat ? Math.max(plan.minSeats ?? 1, seats) : 1
}
