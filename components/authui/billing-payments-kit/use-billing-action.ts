import { useState } from "react"

import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"

// Copyright (c) 2026 AuthUI · shared file 3e8e93ea · MIT License · https://authui.pro/license

/**
 * One action at a time against your backend: `run(key, action)` marks `key` pending, and when the
 * action returns a `BillingError` (or throws) keeps its sentence under `error`. Resolves to
 * whether the action succeeded.
 */
export function useBillingAction() {
  const [pending, setPending] = useState<string | null>(null)
  const [error, setError] = useState<{ key: string; message: string } | null>(null)

  async function run(
    key: string,
    action: () => Promise<void | BillingError> | void | BillingError,
  ): Promise<boolean> {
    setPending(key)
    setError(null)
    let failure: BillingError | undefined
    try {
      failure = (await action()) as BillingError | undefined
    } catch {
      failure = { code: "unknown" }
    }
    setPending(null)
    if (failure) {
      setError({ key, message: billingErrorMessage(failure) })
      return false
    }
    return true
  }

  return { pending, error, run, clearError: () => setError(null) }
}
