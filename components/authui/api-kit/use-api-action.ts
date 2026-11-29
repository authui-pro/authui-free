"use client"

import { useState } from "react"

import { isApiError, type ApiError } from "./api-error"

// Copyright (c) 2026 AuthUI · shared file 07dc6e39 · MIT License · https://authui.pro/license

/**
 * What a block's action callback returns: nothing (or `T`) when it worked, or why it failed. It
 * may also throw an `ApiError`; the block shows it the same way.
 */
export type ApiResult<T = void> = T | ApiError | Promise<T | ApiError>

/**
 * Runs one async action at a time: `pending` while it runs, the `ApiError` it returned or threw in
 * `error` (anything else thrown becomes "unknown"). `run` resolves true when the action worked.
 */
export function useApiAction() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  async function run(action: () => ApiResult): Promise<boolean> {
    setPending(true)
    setError(null)
    try {
      const result = await action()
      if (isApiError(result)) {
        setError(result)
        return false
      }
      return true
    } catch (caught) {
      setError(isApiError(caught) ? caught : { code: "unknown" })
      return false
    } finally {
      setPending(false)
    }
  }

  return { pending, error, setError, run }
}
