/**
 * Throw these from a block's handlers so it shows the right thing. A `FieldError` goes under one
 * field; a `CodeError` under the code boxes (or to the expired / too-many screen); a
 * `RateLimitError` says when to try again and holds "Resend" until then. Any other `Error` shows
 * its message above the button.
 */
// Copyright (c) 2026 AuthUI · shared file 8c81f891 · MIT License · https://authui.pro/license

export class FieldError extends Error {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(message)
    this.name = "FieldError"
  }
}

export class CodeError extends Error {
  readonly attemptsLeft?: number
  constructor(
    readonly reason: "invalid" | "expired" | "too-many",
    options: { attemptsLeft?: number; message?: string } = {},
  ) {
    super(
      options.message ??
        (reason === "expired"
          ? "This code has expired."
          : reason === "too-many"
            ? "Too many tries."
            : "That code didn't work. Check it and try again."),
    )
    this.name = "CodeError"
    this.attemptsLeft = options.attemptsLeft
  }
}

export class RateLimitError extends Error {
  readonly retryAfter?: number
  /** `retryAfter`: seconds, e.g. from the `X-Retry-After` header. */
  constructor(options: { retryAfter?: number; message?: string } = {}) {
    super(
      options.message ??
        (options.retryAfter
          ? `Too many requests. Try again in ${String(options.retryAfter)}s.`
          : "Too many requests. Try again in a moment."),
    )
    this.name = "RateLimitError"
    this.retryAfter = options.retryAfter
  }
}

/** The message to show under the code boxes for a wrong code (with the tries left, if known). */
export function codeMessage(error: CodeError) {
  return error.attemptsLeft === undefined
    ? error.message
    : `${error.message} ${String(error.attemptsLeft)} ${error.attemptsLeft === 1 ? "try" : "tries"} left.`
}

/** Splits a caught error into a field's message or the form's. */
export function errorOf(caught: unknown, fallback: string) {
  if (caught instanceof FieldError) return { field: caught.field, message: caught.message }
  return { field: null, message: caught instanceof Error ? caught.message : fallback }
}
