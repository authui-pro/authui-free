"use client"

import { Loader2Icon } from "lucide-react"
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

import { ErrorText } from "../teams-kit/error-text"
import type { TeamsError } from "../teams-kit/teams-error"

// Copyright (c) 2026 AuthUI · shared file b827842c · MIT License · https://authui.pro/license

/**
 * "Decline invitation?": the inviter is told; Cancel keeps the invitation. The parent runs the
 * action (`onConfirm`) and passes `pending` / `error`; the dialog stays open while it runs.
 */
export function DeclineDialog({
  open,
  onOpenChange,
  inviterName,
  onConfirm,
  pending = false,
  error,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  inviterName: string
  onConfirm: () => void
  pending?: boolean
  error?: TeamsError | null
}) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
    >
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle>Decline invitation?</AlertDialogTitle>
          <AlertDialogDescription>
            {inviterName} will be told. If you change your mind, ask for a new invitation.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ErrorText error={error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button type="button" variant="destructive" disabled={pending} onClick={onConfirm}>
            {pending && (
              <Loader2Icon className="animate-spin" />
            )}
            Decline invitation
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
