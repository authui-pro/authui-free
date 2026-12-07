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

import { InviteRevokeRowUiArt } from "../illustrations/invite-revoke-row-ui-art"
import { ErrorText } from "../teams-kit/error-text"
import { formatSeats } from "../teams-kit/format"
import type { TeamsError } from "../teams-kit/teams-error"
import type { Seats } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file 629053b2 · MIT License · https://authui.pro/license

/**
 * "Revoke invitation for ava@example.com?": the link in the email stops working and the seat it
 * held frees up (`seatsAfter`). The action stays open while `pending`; Cancel closes.
 */
export function RevokeDialog({
  emails,
  open,
  onOpenChange,
  onConfirm,
  seatsAfter,
  pending = false,
  error,
}: {
  emails: readonly string[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  /** Seats once these are revoked: "13 of 15 used". */
  seatsAfter?: Seats
  pending?: boolean
  error?: TeamsError | null
}) {
  const one = emails.length === 1
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
    >
      <AlertDialogContent className="gap-5 sm:max-w-md">
        <InviteRevokeRowUiArt className="w-56 max-w-full justify-self-center [&_svg]:h-auto [&_svg]:w-full" />
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle className="text-lg font-semibold">
            {one
              ? `Revoke invitation for ${emails[0] ?? ""}?`
              : `Revoke ${String(emails.length)} invitations?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {one ? "The link in the email stops working." : "The links in the emails stop working."}
            {seatsAfter &&
              ` ${one ? "The seat it holds frees up" : "The seats they hold free up"}: ${formatSeats(
                seatsAfter.used + (seatsAfter.pending ?? 0),
                seatsAfter.total,
              ).replace(" seats", "")}.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ErrorText error={error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button type="button" variant="destructive" disabled={pending} onClick={onConfirm}>
            {pending && (
              <Loader2Icon className="animate-spin" />
            )}
            {one ? "Revoke invitation" : "Revoke invitations"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
