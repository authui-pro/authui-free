import { Fragment, useSyncExternalStore } from "react"

import { Kbd, KbdGroup } from "@/components/ui/kbd"

// Copyright (c) 2026 AuthUI · shared file ce148e15 · MIT License · https://authui.pro/license

/** Which keyboard to draw: ⌘ ⇧ ⌥ on a Mac, Ctrl Shift Alt elsewhere. */
export type Platform = "mac" | "other"

/**
 * A shortcut as text: chords joined by spaces, keys in a chord by "+". "Mod" is ⌘ on a Mac and
 * Ctrl elsewhere: "Mod+K", "Mod+Shift+K", "G I" (G, then I), "?".
 */
export type Keys = string

/** An action that has a shortcut. `keys: null` = unassigned. */
export interface Shortcut {
  id: string
  /** The section's id (see `sections`). */
  section: string
  label: string
  defaultKeys: Keys | null
  keys: Keys | null
}

/** Sections in the order they are listed. */
export interface ShortcutSection {
  id: string
  label: string
}

const MAC: Record<string, string> = { Mod: "⌘", Shift: "⇧", Alt: "⌥", Ctrl: "⌃", Enter: "↵" }
const OTHER: Record<string, string> = { Mod: "Ctrl" }

/** The platform of this browser (Mac-like when it reports Mac, iPhone or iPad). */
export function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "other"
  return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "mac" : "other"
}

const noSubscribe = () => () => undefined

/**
 * The platform to draw keys for: `override`, else this browser's (a Mac until hydrated, so the
 * server render and the first client render match).
 */
export function usePlatform(override?: Platform): Platform {
  const detected = useSyncExternalStore(noSubscribe, detectPlatform, () => "mac" as const)
  return override ?? detected
}

/** The chords of a shortcut, each a list of key labels for the platform. */
export function keyLabels(keys: Keys, platform: Platform): string[][] {
  const names = platform === "mac" ? MAC : OTHER
  return keys
    .split(" ")
    .filter(Boolean)
    .map((chord) => chord.split("+").map((key) => names[key] ?? key))
}

/** A shortcut as words, for screen readers and search: "⌘ ⇧ K", "G then I". */
export function keysText(keys: Keys, platform: Platform): string {
  return keyLabels(keys, platform)
    .map((chord) => chord.join(" "))
    .join(" then ")
}

/** A shortcut drawn as keys: each chord a group of `<kbd>`, chords joined by "then". */
export function KeyCombo({
  keys,
  platform,
  className,
}: {
  keys: Keys
  platform: Platform
  className?: string
}) {
  return (
    <span className={className ?? "inline-flex items-center gap-1.5"}>
      {keyLabels(keys, platform).map((chord, index) => (
        <Fragment key={index}>
          {index > 0 && <span className="text-muted-foreground text-xs">then</span>}
          <KbdGroup>
            {chord.map((key, k) => (
              <Kbd key={k}>{key}</Kbd>
            ))}
          </KbdGroup>
        </Fragment>
      ))}
    </span>
  )
}

const MODIFIERS = new Set(["Meta", "Control", "Shift", "Alt"])

/**
 * The chord a key press makes ("Mod+Shift+K"), or null for a lone modifier. Letters are upper
 * case; other keys keep their `key` name ("ArrowUp", "/").
 */
export function chordOf(event: KeyboardEvent, platform: Platform): string | null {
  if (MODIFIERS.has(event.key)) return null
  const parts: string[] = []
  const mod = platform === "mac" ? event.metaKey : event.ctrlKey
  if (mod) parts.push("Mod")
  if (platform === "mac" && event.ctrlKey) parts.push("Ctrl")
  if (event.altKey) parts.push("Alt")
  if (event.shiftKey && event.key.length > 1) parts.push("Shift")
  // Shift+letter: the code says which letter (event.key may be a symbol with Alt on a Mac).
  const letter = /^Key([A-Z])$/.exec(event.code)?.[1]
  if (event.shiftKey && event.key.length === 1 && (letter !== undefined || mod)) parts.push("Shift")
  parts.push(
    letter ??
      (event.key === " " ? "Space" : event.key.length === 1 ? event.key.toUpperCase() : event.key),
  )
  return parts.join("+")
}
