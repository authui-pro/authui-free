/** A rating of an answer: thumbs up or down. */
// Copyright (c) 2026 AuthUI · shared file 849d9bb4 · MIT License · https://authui.pro/license

export type FeedbackRating = "good" | "bad"

/** A reason to pick when an answer was bad. `hint` shows under it (report dialog). */
export interface FeedbackReason {
  id: string
  label: string
  hint?: string
}

/** What a person adds to a thumbs-down (each part only when the block shows it). */
export interface FeedbackDetails {
  /** Ids of the reasons picked, in the order shown. */
  reasons: string[]
  comment: string
  /** Whether the conversation is attached for review. */
  includeConversation: boolean
}

/** The reasons for a thumbs-down (inline panel, popover). */
export const FEEDBACK_REASONS: readonly FeedbackReason[] = [
  { id: "inaccurate", label: "Inaccurate" },
  { id: "unsafe", label: "Unsafe or harmful" },
  { id: "off-topic", label: "Off-topic" },
  { id: "instructions", label: "Didn't follow instructions" },
  { id: "too-long", label: "Too long" },
  { id: "other", label: "Other" },
]

/** The reasons to report an answer (report dialog). */
export const REPORT_REASONS: readonly FeedbackReason[] = [
  { id: "wrong-facts", label: "Wrong facts or numbers" },
  {
    id: "harmful",
    label: "Harmful or offensive",
    hint: "Could cause data loss, security or legal issues.",
  },
  { id: "private-data", label: "Private data shown" },
  { id: "other", label: "Something else" },
]

/** "the Example App team" / "the team". */
export const teamOf = (appName?: string) => (appName ? `the ${appName} team` : "the team")

/** "Example App staff" / "our staff". */
export const staffOf = (appName?: string) => (appName ? `${appName} staff` : "our staff")
