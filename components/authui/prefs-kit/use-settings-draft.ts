"use client"

import { useRef, useState } from "react"

// Copyright (c) 2026 AuthUI · shared file 55cb5646 · MIT License · https://authui.pro/license

/** What a save handler returns: nothing (or `{}`) when it worked, `{ error }` with a message when not. */
export type SaveResult = { error?: string } | void

/** Where a settings form is: nothing changed, changes not saved yet, saving, saved, failed. */
export type SaveState = "idle" | "dirty" | "saving" | "saved" | "error"

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/**
 * A settings form's draft. With `auto`, every change is saved at once (`onSave` gets the whole
 * value); otherwise changes wait for `save()` and `cancel()` puts the saved value back. A save
 * that throws or returns `{ error }` keeps the draft and shows the message.
 */
export function useSettingsDraft<T>(
  initial: T,
  { auto, onSave }: { auto: boolean; onSave: (value: T) => Promise<SaveResult> | SaveResult },
) {
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const [state, setState] = useState<SaveState>("idle")
  const [error, setError] = useState<string | null>(null)
  // Auto-save: only the newest change's answer counts.
  const latest = useRef(0)

  async function commit(value: T) {
    const run = ++latest.current
    setState("saving")
    setError(null)
    let message: string | undefined
    try {
      message = (await onSave(value))?.error
    } catch (caught) {
      message = caught instanceof Error ? caught.message : "Couldn't save. Try again."
    }
    if (run !== latest.current) return
    if (message) {
      setError(message)
      setState("error")
      return
    }
    setSaved(value)
    setState("saved")
  }

  function change(next: T) {
    setDraft(next)
    if (auto) void commit(next)
    else setState(same(next, saved) ? "idle" : "dirty")
  }

  return {
    draft,
    saved,
    state,
    error,
    dirty: !same(draft, saved),
    pending: state === "saving",
    /** Sets the whole draft (auto-save saves it). */
    change,
    /** Merges a part of the draft. */
    update: (patch: Partial<T>) => change({ ...draft, ...patch }),
    save: () => commit(draft),
    /** Takes a value saved elsewhere (a dialog's own handler) as both saved and current. */
    replace: (value: T) => {
      setSaved(value)
      setDraft(value)
      setError(null)
      setState("idle")
    },
    /** Sets the draft and saves it at once (a one-click choice). */
    saveValue: (value: T) => {
      setDraft(value)
      return commit(value)
    },
    cancel: () => {
      setDraft(saved)
      setError(null)
      setState("idle")
    },
  }
}
