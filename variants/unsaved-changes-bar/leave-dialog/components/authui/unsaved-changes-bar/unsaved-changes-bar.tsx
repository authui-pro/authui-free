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

  if (!draft.dirty && status.at === "idle")
    return (
      <>
        {leaveDialog}
      </>
    )
  return (
    <>
      <div
        role="region"
        aria-label="Unsaved changes"
        aria-busy={saving || undefined}
        className={cn(
          "bg-card sticky bottom-0 z-20 flex min-h-14 flex-wrap items-center gap-3 rounded-xl border py-2 pr-2.5 pl-4 shadow-[0_8px_20px_-10px_rgb(0_0_0/0.2)]",
          status.at === "error" && "border-destructive/45",
        )}
      >
        <div
          role={status.at === "error" ? "alert" : status.at === "saved" ? "status" : undefined}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-sm"
        >
          {status.at === "saving" && (
            <>
              <span className="text-muted-foreground">{SPINNER}</span>
              <span className="font-medium">Saving…</span>
            </>
          )}
          {status.at === "saved" && (
            <>
              <CircleCheckIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-medium">All changes saved</span>
              <span className="text-muted-foreground">Just now</span>
            </>
          )}
          {status.at === "error" && (
            <>
              <CircleAlertIcon className="text-destructive size-4 flex-none" />
              <span className="font-medium">Couldn&apos;t save</span>
              <span className="text-muted-foreground truncate">{failure}</span>
            </>
          )}
          {status.at === "idle" && (
            <>
              <span aria-hidden="true" className="size-1.5 flex-none rounded-full bg-amber-500" />
              <span className="font-medium">Unsaved changes</span>
              <span className="text-muted-foreground">{countLabel(count, "field", "fields")}</span>
            </>
          )}
        </div>
        {status.at !== "saved" && (
          <div className="ml-auto flex gap-2">
            <Button type="button" variant="ghost" size="sm" disabled={saving} onClick={reset}>
              Reset
            </Button>
            <Button type="button" size="sm" disabled={saving} onClick={() => void save()}>
              {status.at === "error" ? "Try again" : saveLabel}
              <Kbd className="ml-0.5 bg-transparent text-current opacity-70">⌘S</Kbd>
            </Button>
          </div>
        )}
      </div>
      {leaveDialog}
    </>
  )
}
