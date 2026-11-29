// Copyright (c) 2026 AuthUI · shared file f3b53cdb · MIT License · https://authui.pro/license

export type SettingsErrorCode =
  "invalid" | "taken" | "cooldown" | "rate_limited" | "too_large" | "unsupported" | "network"

/**
 * What a profile handler throws so the block can say what went wrong: `{ code }` (this class or
 * any object with a `code`), optionally `retryAfter` in seconds. A plain `Error` shows its message.
 */
export class SettingsError extends Error {
  readonly retryAfter?: number
  constructor(
    readonly code: SettingsErrorCode,
    options: { message?: string; retryAfter?: number } = {},
  ) {
    super(options.message ?? code)
    this.name = "SettingsError"
    this.retryAfter = options.retryAfter
  }
}

const MESSAGES: Record<SettingsErrorCode, string> = {
  invalid: "Some of this isn't valid. Check it and try again.",
  taken: "That's already taken. Try another one.",
  cooldown: "You can't change this again yet.",
  rate_limited: "Too many changes. Try again in a moment.",
  too_large: "That file is too large.",
  unsupported: "That file type isn't supported.",
  network: "Couldn't reach the server. Check your connection and try again.",
}

/** The `code` of a caught error, if it has one. */
export function errorCode(caught: unknown): string | undefined {
  if (typeof caught !== "object" || caught === null || !("code" in caught)) return undefined
  return typeof caught.code === "string" ? caught.code : undefined
}

/** Words for a caught error: by its `code` (`messages` first), else its own message. */
export function errorMessage(caught: unknown, messages: Partial<Record<string, string>> = {}) {
  const code = errorCode(caught)
  const known =
    code === undefined ? undefined : (messages[code] ?? MESSAGES[code as SettingsErrorCode])
  if (known !== undefined) {
    const retryAfter =
      typeof caught === "object" && caught !== null && "retryAfter" in caught
        ? caught.retryAfter
        : undefined
    return code === "rate_limited" && typeof retryAfter === "number"
      ? `Too many changes. Try again in ${String(Math.ceil(retryAfter))}s.`
      : known
  }
  if (caught instanceof Error && caught.message && !(caught instanceof SettingsError))
    return caught.message
  return "Something went wrong. Try again."
}
