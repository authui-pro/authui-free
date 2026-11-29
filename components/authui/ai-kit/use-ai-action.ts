"use client"

import { useState } from "react"

import { isAiError, type AiError } from "./ai-error"

// Copyright (c) 2026 AuthUI · shared file 5381bc8a · MIT License · https://authui.pro/license

/**
 * What a block's action callback returns: nothing (or `T`) when it worked, or why it failed. It
 * may also throw an `AiError`; the block shows it the same way.
 */
export type AiResult<T = void> = T | AiError | Promise<T | AiError>

/**
 * Runs one async action at a time: `pending` while it runs, the `AiError` it returned or threw in
 * `error` (anything else thrown becomes "unknown"). `run` resolves true when the action worked.
 */
export function useAiAction() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<AiError | null>(null)

  async function run(action: () => AiResult): Promise<boolean> {
    setPending(true)
    setError(null)
    try {
      const result = await action()
      if (isAiError(result)) {
        setError(result)
        return false
      }
      return true
    } catch (caught) {
      setError(isAiError(caught) ? caught : { code: "unknown" })
      return false
    } finally {
      setPending(false)
    }
  }

  return { pending, error, setError, run }
}
