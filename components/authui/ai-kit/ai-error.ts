// Copyright (c) 2026 AuthUI · shared file f7e22af4 · MIT License · https://authui.pro/license

export type AiErrorCode =
  | "forbidden"
  | "not_found"
  | "rate_limited"
  | "quota_reached"
  | "model_unavailable"
  | "content_blocked"
  | "validation"
  | "network"
  | "unknown"

/**
 * Why an AI action failed, as your backend reports it. Blocks show `message` when given and a
 * plain sentence for the code otherwise; `field` points at the form field to mark.
 */
export interface AiError {
  code: AiErrorCode
  message?: string
  field?: string
}

const SENTENCES: Record<AiErrorCode, string> = {
  forbidden: "Only owners and admins can change this.",
  not_found: "This no longer exists. Refresh the page.",
  rate_limited: "Too many requests. Wait a moment and try again.",
  quota_reached: "You've used all your AI credits for now.",
  model_unavailable: "This model isn't available right now. Try another one.",
  content_blocked: "This was blocked by the safety settings.",
  validation: "Check the highlighted fields.",
  network: "We couldn't reach the server. Check your connection and try again.",
  unknown: "Something went wrong. Try again.",
}

/** The sentence to show for an error. */
export function aiErrorMessage(error: AiError): string {
  return error.message ?? SENTENCES[error.code]
}

/** Whether an action's result is an `AiError` (actions return `void | AiError`). */
export function isAiError(value: unknown): value is AiError {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    typeof value.code === "string" &&
    value.code in SENTENCES
  )
}
