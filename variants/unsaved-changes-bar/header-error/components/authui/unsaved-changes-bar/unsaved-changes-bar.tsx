"use client"

import { useEffect, useRef, useState } from "react"

import { LoaderCircleIcon, RotateCcwIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"

import { UnsavedLeaveGlassArt } from "../illustrations/unsaved-leave-glass-art"
import { SaveFailedInkArt } from "../illustrations/save-failed-ink-art"
import { LeaveDialog } from "./leave-dialog"
import type { UnsavedDraft } from "./use-unsaved-changes"
import type { DraftChange } from "./unsaved-draft"
import { countLabel } from "./unsaved-draft"
import { formatValue } from "./unsaved-draft"

// Copyright (c) 2026 AuthUI · unsaved-changes-bar 1.0.0 · MIT License · https://authui.pro/license

export { useUnsavedChanges } from "./use-unsaved-changes"
export { EDITED_FIELD, EditedDot, WasLine } from "./edited-mark"

export interface UnsavedChangesBarProps {
  /** The form's draft, from `useUnsavedChanges(saved, labels)`. */
  draft: UnsavedDraft
  /**
   * Saves the edits on your backend. Reject (an `Error` or `{ code, message }`) to show the error:
   * the edits stay in the form.
   */
  onSave: (changes: readonly DraftChange[]) => Promise<void> | void
  /** Seconds the "All changes saved" state stays before the bar hides (default 3). */
  savedHideAfter?: number
  /** The card's title and one line under it (the bar is the card's sticky header). */
  title: string
  description?: string
}

type Status = { at: "idle" } | { at: "saving" } | { at: "saved" } | { at: "error"; message: string }

/** The message of whatever a save rejected with. */
function messageOf(caught: unknown) {
  if (caught && typeof caught === "object" && "message" in caught) {
    const message = (caught as { message: unknown }).message
    if (typeof message === "string" && message) return message
  }
  return "Something went wrong. Your edits are kept."
}

const SPINNER = (
  <LoaderCircleIcon className="size-4 animate-spin" />
)

/**
 * Shows while a form has edits: Reset and Save changes, then saving, saved (it hides after a few
 * seconds) or why it failed, with the edits kept
 * . ⌘S / Ctrl+S saves
 * . Leaving the page with edits asks first, listing them
 * .
 */
export function UnsavedChangesBar({
  draft,
  onSave,
  savedHideAfter = 3,
  title,
  description,
}: UnsavedChangesBarProps) {
  const [status, setStatus] = useState<Status>({ at: "idle" })
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const saving = status.at === "saving"
  const failure = status.at === "error" ? status.message : ""
  const count = draft.changes.length

  async function save(): Promise<boolean> {
    if (saving || !draft.dirty) return false
    clearTimeout(timer.current)
    const values = draft.values
    setStatus({ at: "saving" })
    try {
      await onSave(draft.changes)
      draft.commit(values)
      setStatus({ at: "saved" })
      timer.current = setTimeout(() => setStatus({ at: "idle" }), savedHideAfter * 1000)
      return true
    } catch (caught) {
      setStatus({ at: "error", message: messageOf(caught) })
      return false
    }
  }

  function reset() {
    draft.reset()
    setStatus({ at: "idle" })
  }

  const saveRef = useRef(save)
  useEffect(() => {
    saveRef.current = save
  })
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "s" || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      void saveRef.current()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const [copied, setCopied] = useState(false)
  async function copy() {
    const text = draft.changes
      .map((change) => `${change.label}: ${formatValue(change.from)} → ${formatValue(change.to)}`)
      .join("\n")
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  const copyButton = (
    <Button type="button" variant="ghost" size="sm" onClick={() => void copy()}>
      {copied ? "Copied" : "Copy changes"}
    </Button>
  )

  const [leaveError, setLeaveError] = useState<string | null>(null)
  const leaveDialog = (
    <LeaveDialog
      open={draft.leaving !== null}
      onStay={() => {
        setLeaveError(null)
        draft.stay()
      }}
      onDiscard={() => {
        const go = draft.leaving?.go
        reset()
        draft.stay()
        go?.()
      }}
      onSave={() => {
        const go = draft.leaving?.go
        setLeaveError(null)
        void save().then((saved) => {
          if (!saved) return setLeaveError("Couldn't save. Your edits are kept.")
          draft.stay()
          go?.()
        })
      }}
      saving={saving}
      error={leaveError}
      description={`You changed ${countLabel(count, "setting", "settings")}. ${count === 1 ? "It'll" : "They'll"} be lost if you leave this page.`}
      groups={[{ changes: draft.changes }]}
      picture={<UnsavedLeaveGlassArt />}
    />
  )

  return (
    <>
      <header className="bg-card sticky top-0 z-20 flex flex-wrap items-center gap-3 rounded-t-xl border-b px-6 py-4">
        <div className="grid min-w-48 flex-1 gap-0.5">
          <h2 className="flex items-center gap-2 text-base leading-6 font-semibold">
            {title}
            {draft.dirty && (
              <Badge
                variant="outline"
                className="gap-1.5 border-transparent bg-amber-500/15 text-amber-800 dark:text-amber-300"
              >
                <span aria-hidden="true" className="size-1.5 rounded-full bg-amber-500" />
                {count} unsaved
              </Badge>
            )}
            {status.at === "saved" && (
              <span role="status" className="text-muted-foreground text-sm font-normal">
                All changes saved
              </span>
            )}
          </h2>
          {description && <p className="text-muted-foreground text-sm">{description}</p>}
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" disabled={!draft.dirty || saving} onClick={reset}>
            Reset
          </Button>
          <Button type="button" disabled={!draft.dirty || saving} onClick={() => void save()}>
            {saving && SPINNER}
            {saving ? "Saving…" : "Save"}
            <Kbd className="ml-0.5 bg-transparent text-current opacity-70">⌘S</Kbd>
          </Button>
        </div>
      </header>
      {status.at === "error" && (
        <div
          role="alert"
          className="border-destructive/40 bg-destructive/5 mx-6 mt-5 grid items-center gap-4 rounded-lg border py-3 pr-4 pl-3 sm:grid-cols-[8.25rem_minmax(0,1fr)]"
        >
          <SaveFailedInkArt className="justify-self-center" />
          <div>
            <p className="text-destructive text-sm font-semibold">
              Couldn&apos;t save your changes
            </p>
            <p className="text-muted-foreground mt-0.5 mb-2.5 text-sm">
              {failure} Your {countLabel(count, "edit is", "edits are")} still here.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => void save()}>
                <RotateCcwIcon className="size-4" />
                Try again
              </Button>
              {copyButton}
            </div>
          </div>
        </div>
      )}
      {leaveDialog}
    </>
  )
}
