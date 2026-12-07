// Copyright (c) 2026 AuthUI · shared file 31f7801c · MIT License · https://authui.pro/license

export type TeamsErrorCode =
  | "forbidden"
  | "not_found"
  | "sole_owner"
  | "no_seats"
  | "already_member"
  | "already_invited"
  | "invalid_email"
  | "domain_not_allowed"
  | "expired"
  | "conflict"
  | "rate_limited"
  | "validation"
  | "network"
  | "unknown"

/**
 * Why a Teams action failed, as your backend reports it. Blocks show `message` when given and a
 * plain sentence for the code otherwise; `field` points at the form field to mark.
 */
export interface TeamsError {
  code: TeamsErrorCode
  message?: string
  field?: string
}

const SENTENCES: Record<TeamsErrorCode, string> = {
  forbidden: "Only owners and admins can change this.",
  not_found: "This no longer exists. Refresh the page.",
  sole_owner: "You're the only owner. Transfer ownership first.",
  no_seats: "No seats left. Add seats to your plan first.",
  already_member: "Already a member of this organization.",
  already_invited: "Already invited.",
  invalid_email: "Enter a valid email address.",
  domain_not_allowed: "This email domain isn't allowed here.",
  expired: "This link or invitation has expired.",
  conflict: "Someone else changed this. Refresh and try again.",
  rate_limited: "Too many attempts. Wait a moment and try again.",
  validation: "Check the highlighted fields.",
  network: "We couldn't reach the server. Check your connection and try again.",
  unknown: "Something went wrong. Try again.",
}

/** The sentence to show for an error. */
export function teamsErrorMessage(error: TeamsError): string {
  return error.message ?? SENTENCES[error.code]
}

/** Whether an action's result is a `TeamsError` (actions return `void | TeamsError`). */
export function isTeamsError(value: unknown): value is TeamsError {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    typeof value.code === "string" &&
    value.code in SENTENCES
  )
}
