// Copyright (c) 2026 AuthUI · shared file 6c1bdd2b · MIT License · https://authui.pro/license

export type ApiErrorCode =
  | "forbidden"
  | "step_up_required"
  | "not_found"
  | "name_taken"
  | "key_limit_reached"
  | "invalid_url"
  | "url_unreachable"
  | "invalid_scopes"
  | "invalid_version"
  | "rate_limited"
  | "validation"
  | "network"
  | "unknown"

/**
 * Why an API or webhooks action failed, as your backend reports it. Blocks show `message` when
 * given and a plain sentence for the code otherwise; `field` points at the form field to mark.
 */
export interface ApiError {
  code: ApiErrorCode
  message?: string
  field?: string
}

const SENTENCES: Record<ApiErrorCode, string> = {
  forbidden: "Only owners and admins can change this.",
  step_up_required: "Confirm it's you to continue.",
  not_found: "This no longer exists. Refresh the page.",
  name_taken: "A key with this name already exists. Pick another name.",
  key_limit_reached: "You've reached the key limit. Revoke a key you no longer use.",
  invalid_url: "Enter a full https:// URL.",
  url_unreachable: "We couldn't reach this URL. Check that it's public and answers within 15 s.",
  invalid_scopes: "Pick at least one permission.",
  invalid_version: "This API version doesn't exist.",
  rate_limited: "Too many requests. Wait a moment and try again.",
  validation: "Check the highlighted fields.",
  network: "We couldn't reach the server. Check your connection and try again.",
  unknown: "Something went wrong. Try again.",
}

/** The sentence to show for an error. */
export function apiErrorMessage(error: ApiError): string {
  return error.message ?? SENTENCES[error.code]
}

/** Whether an action's result is an `ApiError` (actions return `void | ApiError`). */
export function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    typeof value.code === "string" &&
    value.code in SENTENCES
  )
}
