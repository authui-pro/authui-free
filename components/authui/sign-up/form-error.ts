/**
 * Throw this from a handler to put the message under one field (e.g. "An account with this
 * email already exists" under the email). Any other `Error` shows above the button.
 */
// Copyright (c) 2026 AuthUI · shared file b2f4846e · MIT License · https://authui.pro/license

export class FieldError extends Error {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(message)
    this.name = "FieldError"
  }
}

/** Splits a caught error into a field's message or the form's. */
export function errorOf(caught: unknown, fallback: string) {
  if (caught instanceof FieldError) return { field: caught.field, message: caught.message }
  return { field: null, message: caught instanceof Error ? caught.message : fallback }
}
