import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import type { BillingInterval } from "../billing-kit/types"
import { PLANS, type PricingPlan, type TaxDisplay } from "../billing-pricing-kit/pricing-plans"

// Copyright (c) 2026 AuthUI · upgrade-plan-dialog 1.0.0 · MIT License · https://authui.pro/license

/** What a buyer picked: the plan, the period and (for per-seat plans) the seats. */
export interface PlanChoice {
  planId: string
  interval: BillingInterval
  seats: number
}

/** An action of your backend: nothing when it worked, or why it failed (it may also throw). */
export type BillingAction = Promise<void | BillingError> | void

/** The plans offered when no `plans` prop is given (edit `PLANS` to yours). */
export const DEFAULT_PLANS: readonly PricingPlan[] = PLANS

/** Prices are shown without tax; totals add a tax line. */
export const TAX_DISPLAY: TaxDisplay = "line"
/** A Monthly | Yearly switch, starting on Monthly. */
export const PERIOD_SWITCH = true
export const START_INTERVAL: BillingInterval = "month"
/** Runs an action; the sentence to show when it failed, or null. */
export async function attempt(action: () => BillingAction): Promise<string | null> {
  try {
    const result = (await action()) as BillingError | undefined
    return result ? billingErrorMessage(result) : null
  } catch (error) {
    return error instanceof Error ? error.message : billingErrorMessage({ code: "unknown" })
  }
}

/** The same moment a year later (renewal of a yearly plan). */
export function addYear(seconds: number): number {
  const date = new Date(seconds * 1000)
  date.setFullYear(date.getFullYear() + 1)
  return Math.floor(date.getTime() / 1000)
}

/** The same moment a month later. */
export function addMonth(seconds: number): number {
  const date = new Date(seconds * 1000)
  date.setMonth(date.getMonth() + 1)
  return Math.floor(date.getTime() / 1000)
}

/** The tax's short name from its label: "VAT 19% (DE)" → "VAT". */
export function taxName(tax: { label: string }): string {
  return tax.label.split(" ")[0] ?? tax.label
}
