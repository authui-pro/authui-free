"use client"

import { useState } from "react"

import { isTeamsError, type TeamsError } from "./teams-error"

// Copyright (c) 2026 AuthUI · shared file c75b8381 · MIT License · https://authui.pro/license

/**
 * What a block's action callback returns: nothing (or `T`) when it worked, or why it failed. It
 * may also throw a `TeamsError`; the block shows it the same way.
 */
export type TeamsResult<T = void> = T | TeamsError | Promise<T | TeamsError>

/**
 * Runs one async action at a time: `pending` while it runs, the `TeamsError` it returned or
 * threw in `error` (anything else thrown becomes "unknown"). `run` resolves true when it worked.
 */
export function useTeamsAction() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<TeamsError | null>(null)

  async function run(action: () => TeamsResult): Promise<boolean> {
    setPending(true)
    setError(null)
    try {
      const result = await action()
      if (isTeamsError(result)) {
        setError(result)
        return false
      }
      return true
    } catch (caught) {
      setError(isTeamsError(caught) ? caught : { code: "unknown" })
      return false
    } finally {
      setPending(false)
    }
  }

  return { pending, error, setError, run }
}
