/** A line of "What's included": what the beta adds, with an optional muted note (e.g. plans). */
// Copyright (c) 2026 AuthUI · shared file a2497a0f · MIT License · https://authui.pro/license

export interface BetaFeature {
  label: string
  note?: string
}

/** The promise about approvals every beta screen repeats. */
export const BETA_PROMISE =
  "Asks before it sends, changes or deletes anything, unless you choose Always allow for that tool"

/** What the beta adds, in the "What's in the beta" popover. */
export const BETA_DETAILS: readonly string[] = [
  "Multi-step tasks with tool calls",
  BETA_PROMISE,
  "Scheduled runs (Pro and Team)",
]

/** The beta terms in short, in the "Beta terms" popover. */
export const BETA_TERMS =
  "Features may change or be removed. Assistant can make mistakes. Check important info. You can leave the beta at any time."

/** 1380 → "1,380". */
export const formatCount = (value: number) => value.toLocaleString("en-US")

/** "the Example App team" / "the team". */
export const teamOf = (appName?: string) => (appName ? `the ${appName} team` : "the team")
