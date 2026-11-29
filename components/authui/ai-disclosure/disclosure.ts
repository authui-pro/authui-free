/** A rating of AI-written content: thumbs up or down. */
// Copyright (c) 2026 AuthUI · shared file a6adbcda · MIT License · https://authui.pro/license

export type DisclosureRating = "good" | "bad"

/** A reason to pick in “What went wrong?” or “Report this content”. */
export interface DisclosureReason {
  id: string
  label: string
}

/** A thumbs up or down, with what a person added to a thumbs-down. */
export interface DisclosureFeedback {
  rating: DisclosureRating
  /** Ids of the reasons picked, in the order shown (thumbs-down only). */
  reasons: string[]
  comment: string
}

/** A report of AI-written content: one reason and optional details. */
export interface DisclosureReport {
  reason: string
  details: string
}

/** A file or page the AI used. `href` makes it a link (opens in a new tab). */
export interface AiSource {
  id: string
  title: string
  href?: string
  /** A file (default) or a web page: picks the icon. */
  kind?: "file" | "page"
  /** A line about it in a citation's card. */
  description?: string
}

/** A person who edited or reviewed the AI text, and when (already formatted). */
export interface AiEditor {
  name: string
  at: string
  /** Avatar letters; default from `name`. */
  initials?: string
}

/** The reasons for a thumbs-down (“What went wrong?”, several at once). */
export const FEEDBACK_REASONS: readonly DisclosureReason[] = [
  { id: "inaccurate", label: "Inaccurate" },
  { id: "unsafe", label: "Unsafe or harmful" },
  { id: "off-topic", label: "Off-topic" },
  { id: "instructions", label: "Didn't follow instructions" },
  { id: "too-long", label: "Too long" },
  { id: "other", label: "Other" },
]

/** The reasons to report content (“Report this content”, one of them). */
export const REPORT_REASONS: readonly DisclosureReason[] = [
  { id: "wrong-facts", label: "Wrong facts or numbers" },
  { id: "harmful", label: "Harmful or offensive" },
  { id: "private-data", label: "Private data shown" },
  { id: "other", label: "Something else" },
]

/** "the Example App team" / "the team". */
export const teamOf = (appName?: string) => (appName ? `the ${appName} team` : "the team")

/** "Jordan Doe" → "JD". */
export const initialsOf = (editor: AiEditor) =>
  editor.initials ??
  editor.name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase()
