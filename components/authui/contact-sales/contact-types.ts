import type { BillingError } from "../billing-kit/billing-error"

// Copyright (c) 2026 AuthUI · contact-sales 1.0.0 · MIT License · https://authui.pro/license

/** What the form sends to your backend. */
export interface ContactRequest {
  email: string
  name?: string
  company?: string
  /** One of the size ranges: "1", "2–20", "21–50", "51–200", "200+". */
  size?: string
  needs?: string
  phone?: string
}

/** A request your backend has stored: what was sent, when, and its reference. */
export interface SentRequest {
  request: ContactRequest
  /** Unix seconds. */
  sentAt: number
  /** Shown under the confirmation: "Request SR-2026-0318". */
  reference?: string
}

/** Your backend's answer: the reference, or why it failed (it may also throw). */
export type ContactResult = Promise<{ reference?: string } | BillingError | void>

/** One line of what Enterprise adds. */
export interface Benefit {
  title: string
  description?: string
  icon?: "key" | "shield" | "file" | "support" | "lock" | "users"
}

export const COMPANY_SIZES = ["1", "2–20", "21–50", "51–200", "200+"] as const
