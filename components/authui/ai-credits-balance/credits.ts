/** A one-time credit pack. Prices in dollars. */
// Copyright (c) 2026 AuthUI · shared file a0e32fbc · MIT License · https://authui.pro/license

export interface CreditPack {
  id: string
  credits: number
  price: number
  /** Price per 1,000 credits, for "$9 per 1,000". */
  perThousand: number
  /** Saving against the smallest pack, in percent ("save 10%"). */
  savePercent?: number
}

/** The packs every workspace can buy (Example App's price list). */
export const CREDIT_PACKS: readonly CreditPack[] = [
  { id: "pack-1000", credits: 1000, price: 10, perThousand: 10 },
  { id: "pack-5000", credits: 5000, price: 45, perThousand: 9, savePercent: 10 },
  { id: "pack-20000", credits: 20000, price: 160, perThousand: 8, savePercent: 20 },
]

/** The workspace's credits by kind: used in this order (plan → bonus → purchased). */
export interface CreditBalance {
  plan: number
  bonus: number
  purchased?: number
}

/** A saved payment method, as you show it ("Visa •••• 4242"). */
export interface PaymentCard {
  id: string
  label: string
}

/** Auto top-up: buy `packId` when the balance drops below `threshold`. */
export interface AutoTopUp {
  enabled: boolean
  threshold: number
  packId: string
}

/** A pack purchase as your backend records it. Dates are pre-formatted for display. */
export interface CreditReceipt {
  /** "R-20261128-0001". */
  id: string
  /** "Nov 28, 2026, 10:45". */
  date: string
  credits: number
  price: number
  /** "Visa •••• 4242". */
  card: string
  /** "Jordan Doe". */
  boughtBy?: string
}

/** A line of the credits history: positive for grants and purchases, negative for usage. */
export interface CreditHistoryRow {
  id: string
  /** "Today", "Nov 24, 2026". */
  date: string
  title: string
  detail?: string
  credits: number
}

export const formatCredits = (credits: number) => credits.toLocaleString("en-US")

export const formatUsd = (dollars: number) =>
  dollars.toLocaleString("en-US", { style: "currency", currency: "USD" })

/** "+1,000" / "−214" (a real minus sign). */
export const signedCredits = (credits: number) =>
  `${credits < 0 ? "−" : "+"}${formatCredits(Math.abs(credits))}`

/** "$9 per 1,000 · save 10%". */
export const packRate = (pack: CreditPack) =>
  `$${String(pack.perThousand)} per 1,000${pack.savePercent ? ` · save ${String(pack.savePercent)}%` : ""}`

export const balanceTotal = (balance: CreditBalance) =>
  balance.plan + balance.bonus + (balance.purchased ?? 0)
