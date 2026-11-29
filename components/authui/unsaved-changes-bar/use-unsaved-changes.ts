"use client"

import { useState } from "react"

import { useLeaveGuard } from "./use-leave-guard"
import { changesOf, sameValue, type DraftChange, type DraftValues } from "./unsaved-draft"

// Copyright (c) 2026 AuthUI · unsaved-changes-bar 1.0.0 · MIT License · https://authui.pro/license

/**
 * A form's draft: the saved values, what the form shows now and the difference. Keep the form's
 * inputs on `values` / `set`; after a save, `commit()` makes the current values the saved ones.
 * While there are edits, leaving the page asks first (`leaving` holds where to); wrap your own
 * navigation (`router.push`) in `confirmLeave(() => router.push(…))`.
 */
export function useUnsavedChanges<T extends DraftValues>(
  saved: T,
  labels: Partial<Record<keyof T & string, string>> = {},
) {
  const [initial, setInitial] = useState(saved)
  const [values, setValues] = useState(saved)
  const changes = changesOf(initial, values, labels)
  const dirty = changes.length > 0
  const [leaving, setLeaving] = useState<{ go: () => void } | null>(null)
  const confirmLeave = useLeaveGuard({ active: dirty, onAttempt: (go) => setLeaving({ go }) })

  return {
    values,
    initial,
    changes,
    dirty,
    labels,
    /** Sets one field. */
    set: <K extends keyof T>(key: K, value: T[K]) =>
      setValues((current) => ({ ...current, [key]: value })),
    /** Whether a field differs from what was saved. */
    isChanged: (key: keyof T) => !sameValue(initial[key], values[key]),
    /** Back to the saved values. */
    reset: () => setValues(initial),
    /** These values (the current ones by default) are now the saved ones. */
    commit: (savedValues: T = values) => setInitial(savedValues),
    confirmLeave,
    /** A navigation waiting for an answer (the leave dialog is open while it is set). */
    leaving,
    /** Closes the leave dialog without leaving. */
    stay: () => setLeaving(null),
  }
}

/** What the bar needs of a draft (any `useUnsavedChanges` result fits). */
export interface UnsavedDraft {
  values: DraftValues
  changes: readonly DraftChange[]
  dirty: boolean
  reset(): void
  commit(values?: DraftValues): void
  leaving: { go: () => void } | null
  stay(): void
}
