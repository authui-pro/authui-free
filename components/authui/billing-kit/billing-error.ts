/**
 * Why a billing action failed, as your backend reports it. Blocks show `message` when given and a
 * plain sentence for the code otherwise; they never show a provider's raw text.
 */
// Copyright (c) 2026 AuthUI · shared file 77e14d5e · MIT License · https://authui.pro/license

export type BillingErrorCode =
  | "card_declined"
  | "insufficient_funds"
  | "expired_card"
  | "authentication_required"
  | "invalid_promo_code"
  | "promo_code_expired"
  | "promo_code_not_applicable"
  | "invalid_tax_id"
  | "forbidden"
  | "network"
  | "unknown"

export interface BillingError {
  code: BillingErrorCode
  message?: string
}

const SENTENCES: Record<BillingErrorCode, string> = {
  card_declined: "Your bank declined the card. Try another card or contact your bank.",
  insufficient_funds: "The card has insufficient funds. Try another card.",
  expired_card: "The card has expired. Add a card that is still valid.",
  authentication_required: "Your bank needs you to confirm this payment.",
  invalid_promo_code: "This code doesn't exist. Check it for typos.",
  promo_code_expired: "This code has expired.",
  promo_code_not_applicable: "This code doesn't apply to this plan.",
  invalid_tax_id: "This tax ID doesn't look right. Check the country and the number.",
  forbidden: "Only owners and billing admins can change billing.",
  network: "We couldn't reach the server. Check your connection and try again.",
  unknown: "Something went wrong. Try again.",
}

/** The sentence to show for an error. */
export function billingErrorMessage(error: BillingError): string {
  return error.message ?? SENTENCES[error.code]
}
