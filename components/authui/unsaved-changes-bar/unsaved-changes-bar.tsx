"use client"

import { useEffect, useRef, useState } from "react"

import { LoaderCircleIcon, CircleCheckIcon, CircleAlertIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"

import { cn } from "@/lib/utils"

import { UnsavedLeaveGlassArt } from "../illustrations/unsaved-leave-glass-art"
import { LeaveDialog } from "./leave-dialog"
import type { UnsavedDraft } from "./use-unsaved-changes"
import type { DraftChange } from "./unsaved-draft"
import { countLabel } from "./unsaved-draft"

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
}: UnsavedChangesBarProps) {
  const [status, setStatus] = useState<Status>({ at: "idle" })
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const saving = status.at === "saving"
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

  const saveLabel = (
    <>
      {saving && SPINNER}
      {saving ? "Saving…" : "Save changes"}
    </>
  )

  const visible = draft.dirty || status.at !== "idle"
  return (
    <>
      <div
        role="region"
        aria-label="Unsaved changes"
        aria-busy={saving || undefined}
        className={cn(
          "bg-foreground text-background sticky bottom-4 z-20 mx-auto flex w-fit max-w-full items-center gap-2 rounded-full py-1.5 pr-1.5 pl-4 text-sm font-medium shadow-[0_12px_28px_-8px_rgb(0_0_0/0.35)] transition-[opacity,translate] duration-200",
          visible ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0",
        )}
      >
        {status.at === "saved" ? (
          <span role="status" className="flex items-center gap-2 py-1.5 pr-3">
            <CircleCheckIcon className="size-4 text-emerald-400 dark:text-emerald-600" />
            All changes saved
          </span>
        ) : (
          <>
            <span
              role={status.at === "error" ? "alert" : undefined}
              className="flex min-w-0 items-center gap-2 truncate"
            >
              {status.at === "error" ? (
                <CircleAlertIcon className="size-4 flex-none text-red-400 dark:text-red-600" />
              ) : (
                <span aria-hidden="true" className="size-1.5 flex-none rounded-full bg-amber-500" />
              )}
              <span className="truncate">
                {status.at === "error" ? "Couldn't save" : "You have unsaved changes"}
              </span>
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={saving}
              onClick={reset}
              className="text-background/80 hover:bg-background/10 hover:text-background rounded-full"
            >
              Reset
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={saving}
              onClick={() => void save()}
              className="bg-background text-foreground hover:bg-background/90 rounded-full"
            >
              {status.at === "error" ? "Try again" : saveLabel}
              <Kbd className="ml-0.5 bg-transparent">⌘S</Kbd>
            </Button>
          </>
        )}
      </div>
      {leaveDialog}
    </>
  )
}
