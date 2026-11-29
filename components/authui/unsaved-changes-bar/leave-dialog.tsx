"use client"

import type { ReactNode } from "react"

import { PencilIcon, InfoIcon, LoaderCircleIcon } from "lucide-react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

import { formatValue, type DraftChange } from "./unsaved-draft"

// Copyright (c) 2026 AuthUI · shared file aead7a28 · MIT License · https://authui.pro/license

/** The edits of one part of the page (a settings section), or of the whole form without `label`. */
export interface LeaveGroup {
  label?: string
  changes: readonly DraftChange[]
}

/**
 * "Leave without saving?": what changed, old → new, then Discard / Stay / Save and leave.
 * `picture` replaces the icon in a circle. Stays open while saving; an `error` keeps it open.
 */
export function LeaveDialog({
  open,
  onStay,
  onDiscard,
  onSave,
  saving = false,
  error,
  description,
  groups,
  picture,
}: {
  open: boolean
  onStay: () => void
  onDiscard: () => void
  onSave: () => void
  saving?: boolean
  error?: string | null
  description: string
  groups: readonly LeaveGroup[]
  picture?: ReactNode
}) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !saving) onStay()
      }}
    >
      <AlertDialogContent className="gap-5 sm:max-w-md">
        <div aria-hidden="true" className="grid justify-items-center">
          {picture ?? (
            <span className="grid size-12 place-items-center rounded-full bg-amber-500/12 text-amber-600 dark:text-amber-400">
              <PencilIcon className="size-5" />
            </span>
          )}
        </div>
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid max-h-60 gap-3 overflow-y-auto">
          {groups.map((group, index) => (
            <div key={group.label ?? index} className="grid gap-1.5">
              {group.label && (
                <p className="text-muted-foreground text-xs font-medium">{group.label}</p>
              )}
              <dl className="divide-y rounded-lg border text-sm">
                {group.changes.map((change) => (
                  <div
                    key={change.key}
                    className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 px-3 py-2.5"
                  >
                    <dt className="text-muted-foreground truncate">{change.label}</dt>
                    <dd className="grid min-w-0">
                      <s className="text-muted-foreground truncate text-[13px]">
                        {formatValue(change.from)}
                      </s>
                      <span className="truncate font-medium">{formatValue(change.to)}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <InfoIcon className="size-3.5" />
          Closing the tab shows your browser&apos;s own warning.
        </p>
        <AlertDialogFooter className="sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            disabled={saving}
            onClick={onDiscard}
            className="text-destructive hover:text-destructive"
          >
            Discard
          </Button>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <AlertDialogCancel disabled={saving}>Stay</AlertDialogCancel>
            <Button type="button" disabled={saving} onClick={onSave}>
              {saving && (
                <LoaderCircleIcon className="size-4 animate-spin" />
              )}
              Save and leave
            </Button>
          </div>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
