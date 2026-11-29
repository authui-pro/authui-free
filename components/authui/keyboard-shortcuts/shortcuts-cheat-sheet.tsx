"use client"

import { Fragment, useEffect, useState, type ReactNode } from "react"
import { SearchIcon } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"

import {
  KeyCombo,
  keysText,
  usePlatform,
  type Platform,
  type Shortcut,
  type ShortcutSection,
} from "../prefs-kit/shortcut-keys"

// Copyright (c) 2026 AuthUI · shortcuts-cheat-sheet 1.0.0 · MIT License · https://authui.pro/license

export type { Keys, Platform, Shortcut, ShortcutSection } from "../prefs-kit/shortcut-keys"

export interface ShortcutsCheatSheetProps {
  shortcuts: readonly Shortcut[]
  sections: readonly ShortcutSection[]
  /** Controlled: whether it is open (leave out to let the block open and close itself). */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Your shortcut settings page. */
  customizeHref: string
  /** A search to start with. */
  defaultQuery?: string
  /** ⌘ or Ctrl (default: from this browser). */
  platform?: Platform
  title?: string
}

/** The dialog's width and the sections' grid. */
const LAYOUT = { dialog: "gap-4 sm:max-w-2xl", grid: "grid gap-x-8 gap-y-5 sm:grid-cols-2" }

/** The text with the parts matching `query` marked. */
function highlight(text: string, query: string): ReactNode {
  if (!query) return text
  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"))
  return parts.map((part, index) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark
        key={index}
        className="rounded-sm bg-amber-200/70 px-0.5 text-inherit dark:bg-amber-400/30"
      >
        {part}
      </mark>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  )
}

/** Whether a key press happens while typing (a field, a text area, an editable element). */
function typing(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
}

/**
 * Every keyboard shortcut in one overlay, by section
 * , with search
 * . Opens on "?" anywhere outside a text field
 * .
 */
export function ShortcutsCheatSheet({
  title = "Keyboard shortcuts",
  ...props
}: ShortcutsCheatSheetProps) {
  const [ownOpen, setOwnOpen] = useState(false)
  const open = props.open ?? ownOpen
  const setOpen = (next: boolean) => {
    setOwnOpen(next)
    props.onOpenChange?.(next)
  }
  const platform = usePlatform(props.platform)
  const [query, setQuery] = useState(props.defaultQuery ?? "")
  const q = query.trim()
  const shown = q
    ? props.shortcuts.filter(
        (s) =>
          s.keys !== null &&
          (s.label.toLowerCase().includes(q.toLowerCase()) ||
            keysText(s.keys, platform).toLowerCase().includes(q.toLowerCase())),
      )
    : props.shortcuts.filter((s) => s.keys !== null)

  const { onOpenChange } = props
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "?" || event.metaKey || event.ctrlKey || typing(event.target)) return
      event.preventDefault()
      setOwnOpen(true)
      onOpenChange?.(true)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onOpenChange])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className={LAYOUT.dialog}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">
            Every keyboard shortcut, by section.
          </DialogDescription>
        </DialogHeader>
        <div className="relative">
          <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 [&_svg]:size-4">
            <SearchIcon />
          </span>
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search shortcuts"
            aria-label="Search shortcuts"
            className="pr-24 pl-8"
          />
          {q && (
            <span
              aria-live="polite"
              className="bg-muted text-muted-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded-md px-1.5 py-0.5 text-xs"
            >
              {shown.length} {shown.length === 1 ? "result" : "results"}
            </span>
          )}
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          {shown.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center text-sm">No shortcuts match</p>
          ) : (
            <div className={LAYOUT.grid}>
              {props.sections.map((section) => {
                const rows = shown.filter((s) => s.section === section.id)
                if (rows.length === 0) return null
                return (
                  <section key={section.id} aria-label={section.label}>
                    <h3 className="text-muted-foreground mb-1 text-xs font-medium">
                      {section.label}
                    </h3>
                    <ul className="divide-y">
                      {rows.map((s) => (
                        <li
                          key={s.id}
                          className="flex items-center justify-between gap-4 py-2 text-sm"
                        >
                          <span>{highlight(s.label, q)}</span>
                          {s.keys && <KeyCombo keys={s.keys} platform={platform} />}
                        </li>
                      ))}
                    </ul>
                  </section>
                )
              })}
            </div>
          )}
        </div>
        <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs">
          <span className="flex items-center gap-1.5">
            Press <Kbd>?</Kbd> anywhere to open this
          </span>
          <a
            href={props.customizeHref}
            className="text-foreground ml-auto font-medium underline underline-offset-4"
          >
            Customize shortcuts
          </a>
        </div>
      </DialogContent>
    </Dialog>
  )
}
