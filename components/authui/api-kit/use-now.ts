"use client"

import { useEffect, useState } from "react"

// Copyright (c) 2026 AuthUI · shared file 66fa3ea6 · MIT License · https://authui.pro/license

/**
 * Unix seconds (whole) for "now": the `now` prop when given, else the clock as it was at mount,
 * so a render stays pure and a page rendered for a given moment reads the same everywhere. A
 * changed `now` prop is followed. With `tickMs` the value also advances by the time passed
 * (checked every `tickMs` ms, e.g. 1000 for a countdown), counted from the latest `now`.
 */
export function useNow(now?: number, tickMs?: number): number {
  const [mountedAt] = useState(() => Math.floor(Date.now() / 1000))
  const [wall, setWall] = useState(mountedAt)
  const [origin, setOrigin] = useState({ now, wall: mountedAt })
  if (origin.now !== now) setOrigin({ now, wall })

  useEffect(() => {
    if (tickMs === undefined) return
    const timer = setInterval(() => setWall(Math.floor(Date.now() / 1000)), tickMs)
    return () => clearInterval(timer)
  }, [tickMs])

  return Math.floor(now ?? mountedAt) + (wall - origin.wall)
}
