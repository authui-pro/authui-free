"use client"

import { useEffect } from "react"

import { Kbd, KbdGroup } from "@/components/ui/kbd"

// Copyright (c) 2026 AuthUI · shared file 1773fa1c · MIT License · https://authui.pro/license

/**
 * ⌘1–⌘9 (Ctrl on Windows and Linux) pick the 1st–9th of `ids` from anywhere on the page. Some
 * browsers keep these keys for their tabs; in a desktop app (or with your own keys) they reach
 * the page.
 */
export function useSwitchShortcuts(ids: readonly string[], onPick: (id: string) => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
      if (!/^[1-9]$/.test(event.key)) return
      const id = ids[Number(event.key) - 1]
      if (id === undefined) return
      event.preventDefault()
      onPick(id)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })
}

/** "⌘ 2" for the organization at `index` (0-based); nothing past the 9th. */
export function ShortcutKeys({ index, className }: { index: number; className?: string }) {
  if (index > 8) return null
  return (
    <KbdGroup aria-label={`Command ${String(index + 1)}`} className={className}>
      <Kbd>⌘</Kbd>
      <Kbd>{index + 1}</Kbd>
    </KbdGroup>
  )
}
