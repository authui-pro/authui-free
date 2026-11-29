"use client"

import { useEffect, useState } from "react"

// Copyright (c) 2026 AuthUI · shared file 88a6c666 · MIT License · https://authui.pro/license

/**
 * Seconds left before "Resend" works again. Starts counting on mount (the first message was just
 * sent) and again on every `restart()`; `restart(seconds)` waits that long instead, e.g. a
 * `RateLimitError`'s `retryAfter`.
 */
export function useResendCooldown(seconds = 30) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    if (left <= 0) return
    const timer = setTimeout(() => setLeft((now) => now - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])
  return { left, restart: (wait = seconds) => setLeft(wait) }
}
