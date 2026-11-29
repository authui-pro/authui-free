import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import type { SaveState } from "./use-settings-draft"

// Copyright (c) 2026 AuthUI · shared file 628dcb06 · MIT License · https://authui.pro/license

/** A settings card: a title and a line under it, the rows, and a footer with a top border. */
export function SettingsCard({
  title,
  description,
  titleId,
  footer,
  className,
  children,
}: {
  title: ReactNode
  description?: ReactNode
  /** The heading's id, so the section is named by it. */
  titleId: string
  footer?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "bg-card text-card-foreground w-full overflow-hidden rounded-xl border shadow-sm",
        className,
      )}
    >
      <header className="grid gap-1.5 p-6">
        <h2 id={titleId} className="text-base leading-none font-semibold">
          {title}
        </h2>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </header>
      {children}
      {footer && (
        <footer className="bg-muted/30 flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4">
          {footer}
        </footer>
      )}
    </section>
  )
}

/** A row of settings: its label and a line under it on the left, the control on the right. */
export function SettingRow({
  label,
  description,
  htmlFor,
  labelId,
  stacked = false,
  className,
  children,
}: {
  label: ReactNode
  description?: ReactNode
  /** The control's id, when it is one field (switch, select). */
  htmlFor?: string
  /** The label's id, for a group (`aria-labelledby`). */
  labelId?: string
  /** The control under the label instead of beside it. */
  stacked?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        "flex gap-x-6 gap-y-3 px-6 py-4",
        stacked ? "flex-col" : "flex-wrap items-center justify-between",
        className,
      )}
    >
      <div className="grid min-w-0 flex-1 gap-1">
        {htmlFor ? (
          <label id={labelId} htmlFor={htmlFor} className="text-sm leading-none font-medium">
            {label}
          </label>
        ) : (
          <p id={labelId} className="text-sm leading-none font-medium">
            {label}
          </p>
        )}
        {description && <div className="text-muted-foreground text-sm">{description}</div>}
      </div>
      <div className={cn("flex items-center gap-2", !stacked && "flex-none")}>{children}</div>
    </div>
  )
}

/** The footer's left side: unsaved changes (amber dot), saving, saved, or the error. */
export function SaveStatus({
  state,
  error,
  dirtyLabel = "Unsaved changes",
  hint,
}: {
  state: SaveState
  error?: string | null
  dirtyLabel?: string
  /** Shown when nothing is going on (auto-save: "Changes save as you make them"). */
  hint?: ReactNode
}) {
  if (state === "error")
    return (
      <p role="alert" className="text-destructive text-sm">
        {error ?? "Couldn't save. Try again."}
      </p>
    )
  return (
    <p aria-live="polite" className="text-muted-foreground flex items-center gap-2 text-sm">
      {state === "dirty" && (
        <>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-amber-500" />
          {dirtyLabel}
        </>
      )}
      {state === "saving" && "Saving…"}
      {state === "saved" && "Saved"}
      {state === "idle" && hint}
    </p>
  )
}

/**
 * The footer's buttons: an optional reset on the left of them, Cancel and Save (button saving), or
 * nothing but the status (auto-save). `blocked` disables Save and says why.
 */
export function SaveActions({
  auto,
  state,
  dirty,
  onCancel,
  onSave,
  reset,
  blocked,
  saveLabel = "Save changes",
  cancelLabel = "Cancel",
}: {
  auto: boolean
  state: SaveState
  dirty: boolean
  onCancel: () => void
  onSave: () => void
  /** A reset button ("Reset to defaults"), shown before Cancel. */
  reset?: { label: string; onClick: () => void; disabled?: boolean }
  /** Why Save can't run now (shown as its description). */
  blocked?: string
  saveLabel?: string
  cancelLabel?: string
}) {
  const pending = state === "saving"
  return (
    <div className="ml-auto flex flex-wrap items-center gap-2">
      {reset && (
        <Button
          type="button"
          variant="ghost"
          disabled={pending || reset.disabled === true}
          onClick={reset.onClick}
        >
          {reset.label}
        </Button>
      )}
      {!auto && (
        <>
          <Button type="button" variant="ghost" disabled={pending || !dirty} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            disabled={pending || !dirty || blocked !== undefined}
            title={blocked}
            onClick={onSave}
          >
            {pending ? "Saving…" : saveLabel}
          </Button>
        </>
      )}
    </div>
  )
}
