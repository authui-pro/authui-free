"use client"

import { useState } from "react"

// Copyright (c) 2026 AuthUI · shared file a206d6a8 · MIT License · https://authui.pro/license

/**
 * A value that is controlled when its prop is given (`value` not undefined), else kept here from
 * `initial`. `onChange` hears every change either way. Blocks use it for `view` / `open`.
 */
export function useControllable<T>(
  value: T | undefined,
  initial: T,
  onChange?: (value: T) => void,
) {
  const [own, setOwn] = useState(initial)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}
