// Copyright (c) 2026 AuthUI · shared file 44cfaf7e · MIT License · https://authui.pro/license

export type DataErrorCode =
  "network" | "rate_limited" | "forbidden" | "cooldown" | "expired" | "not_found" | "invalid"

/**
 * What a handler throws so the block can say what went wrong: `{ code }` (this class or any
 * object with a `code`), optionally `retryAfter` in seconds. A plain `Error` shows its message.
 */
export class DataError extends Error {
  readonly retryAfter?: number
  constructor(
    readonly code: DataErrorCode,
    options: { message?: string; retryAfter?: number } = {},
  ) {
    super(options.message ?? code)
    this.name = "DataError"
    this.retryAfter = options.retryAfter
  }
}

const MESSAGES: Record<DataErrorCode, string> = {
  network: "Couldn't reach the server. Check your connection and try again.",
  rate_limited: "Too many tries. Try again in a moment.",
  forbidden: "You don't have permission to change this.",
  cooldown: "You can't do this again yet.",
  expired: "This has expired. Start again.",
  not_found: "This no longer exists. Refresh the page.",
  invalid: "Something in this isn't valid. Check it and try again.",
}

/** The `code` of a caught error, if it has one. */
export function errorCode(caught: unknown): string | undefined {
  if (typeof caught !== "object" || caught === null || !("code" in caught)) return undefined
  return typeof caught.code === "string" ? caught.code : undefined
}

/** Words for a caught error: by its `code` (`messages` first), else its own message. */
export function errorMessage(caught: unknown, messages: Partial<Record<string, string>> = {}) {
  const code = errorCode(caught)
  const known = code === undefined ? undefined : (messages[code] ?? MESSAGES[code as DataErrorCode])
  if (known !== undefined) {
    const retryAfter =
      typeof caught === "object" && caught !== null && "retryAfter" in caught
        ? caught.retryAfter
        : undefined
    return code === "rate_limited" && typeof retryAfter === "number"
      ? `Too many tries. Try again in ${String(Math.ceil(retryAfter))}s.`
      : known
  }
  if (caught instanceof Error && caught.message && !(caught instanceof DataError))
    return caught.message
  return "Something went wrong. Try again."
}
