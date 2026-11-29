/** The mark beside a model's name (an icon on a soft tile). */
// Copyright (c) 2026 AuthUI · shared file c3613e89 · MIT License · https://authui.pro/license

export type ModelMarkIcon = "zap" | "sparkles" | "image" | "lightbulb"

/** A model the assistant can use, as your backend lists it. */
export interface AiModel {
  /** Your model id, e.g. "atlas-1". */
  id: string
  name: string
  /** One short line: what it is good at (the menu). */
  description?: string
  /** A longer line for the settings card; default `description`. */
  details?: string
  /** "Best for" in Compare models: "Quick edits". */
  bestFor?: string
  /** What one message costs, in credits (flat, whatever its length or effort). */
  credits: number
  /** Speed from 1 (slowest) to 4 (fastest), as dots in the settings card. */
  speed?: 1 | 2 | 3 | 4
  /** A label beside the name: "Default", "New". */
  badge?: string
  /** Needs a higher plan: shown with the plan gate, picking it offers the upgrade. */
  locked?: boolean
  mark?: ModelMarkIcon
}

/** How hard the model thinks: slower answers, same credits per message. */
export type Effort = "fast" | "balanced" | "thorough"

export const EFFORTS: readonly { id: Effort; label: string }[] = [
  { id: "fast", label: "Fast" },
  { id: "balanced", label: "Balanced" },
  { id: "thorough", label: "Thorough" },
]

export const EFFORT_HINT = "Higher effort answers more slowly. Credits per message stay the same."

/** The plan a locked model needs, and what the upgrade dialogs and the plans sheet say. */
export interface PlanOffer {
  /** The plan to upgrade to: "Team". */
  plan: string
  /** The plan now: "Pro". */
  currentPlan: string
  /** Your customer's workspace, for "Upgrade Example Inc. to Team?". */
  workspaceName?: string
  /** The sentence under "Upgrade … to Team?". */
  pitch: string
  /** What the plan adds, as a short list. */
  perks: readonly string[]
  /** Rows of Compare plans besides the models (filled in from the model list). */
  rows?: readonly { feature: string; current: string | boolean; next: string | boolean }[]
  /** A line under the plans table: "Your 420 bonus credits carry over." */
  note?: string
}

/** What `onUpgrade` reports after the upgrade, for "You're on Team". */
export interface UpgradeReceipt {
  /** "Example Inc. now has 10,000 credits a month, pooled, and Atlas Reasoning." */
  summary?: string
  /** Credits available now. */
  availableCredits?: number
  /** When the plan's credits reset: "Dec 1, 2026". */
  resetsOn?: string
}

/** 1,640 */
export const formatCredits = (credits: number) => credits.toLocaleString("en-US")

/** "1 credit per message" / "12 credits per message". */
export const perMessage = (credits: number) =>
  `${formatCredits(credits)} ${credits === 1 ? "credit" : "credits"} per message`

/** "Atlas Reasoning" / "Atlas Reasoning and Atlas Max". */
export const namesOf = (models: readonly AiModel[]) =>
  models.length <= 1
    ? (models[0]?.name ?? "")
    : `${models
        .slice(0, -1)
        .map((m) => m.name)
        .join(", ")} and ${models[models.length - 1]?.name ?? ""}`
