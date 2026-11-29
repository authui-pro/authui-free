"use client"

import { useCallback, useEffect, useRef } from "react"

// Copyright (c) 2026 AuthUI · shared file a1b33e32 · MIT License · https://authui.pro/license

/**
 * Asks before leaving while `active`: a click on a link of this site (not a new tab, not a
 * download, not `isInside(url)`) is stopped and handed to `onAttempt(go)`, where `go()` follows it.
 * Closing or reloading the tab gets the browser's own warning (browsers don't allow more).
 * Programmatic navigation (`router.push`) can't be seen: wrap it in the returned `confirmLeave`.
 */
export function useLeaveGuard({
  active,
  onAttempt,
  isInside = () => false,
}: {
  active: boolean
  onAttempt: (go: () => void) => void
  /** Links that don't leave (e.g. other settings sections, which keep the draft). */
  isInside?: (url: URL) => boolean
}) {
  const latest = useRef({ active, onAttempt, isInside })
  useEffect(() => {
    latest.current = { active, onAttempt, isInside }
  })

  useEffect(() => {
    if (!active) return
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
    }
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element | null)?.closest?.("a[href]")
      if (!(link instanceof HTMLAnchorElement)) return
      if (link.target && link.target !== "_self") return
      if (link.hasAttribute("download")) return
      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin) return
      const here = new URL(window.location.href)
      if (url.pathname === here.pathname && url.search === here.search && url.hash) return
      if (latest.current.isInside(url)) return
      event.preventDefault()
      latest.current.onAttempt(() => window.location.assign(url.href))
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    document.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload)
      document.removeEventListener("click", onClick, true)
    }
  }, [active])

  /** Runs `go` at once when there is nothing to lose, else asks first. */
  return useCallback((go: () => void) => {
    if (latest.current.active) latest.current.onAttempt(go)
    else go()
  }, [])
}
