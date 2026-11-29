"use client"

import type { ReactNode } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { conversations, type ChatCounts } from "./data-controls"

// Copyright (c) 2026 AuthUI · shared file 70dd70e5 · MIT License · https://authui.pro/license

/**
 * "Delete all chats?": the count, the pinned ones and shared links, "This can't be undone". The
 * dialog stays open with the error when `onDelete` fails; `onDeleted` runs once it worked.
 */
export function DeleteAllChatsDialog({
  open,
  onOpenChange,
  chats,
  picture,
  onDelete,
  onDeleted,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  chats: ChatCounts
  /** The picture above the title. */
  picture?: ReactNode
  onDelete: () => AiResult
  onDeleted: () => void
}) {
  const remove = useAiAction()
  const pinned =
    chats.pinned === 0
      ? ""
      : chats.pinned === 1
        ? ", including the pinned one"
        : `, including ${String(chats.pinned)} pinned`

  async function confirm() {
    if (await remove.run(onDelete)) onDeleted()
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (remove.pending) return
        remove.setError(null)
        onOpenChange(next)
      }}
    >
      <AlertDialogContent>
        {picture && <div className="justify-self-start">{picture}</div>}
        <AlertDialogHeader>
          <AlertDialogTitle>Delete all chats?</AlertDialogTitle>
          <AlertDialogDescription>
            All {conversations(chats.count)} are deleted{pinned} and any shared links. This
            can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ErrorText error={remove.error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={remove.pending}
            onClick={(event) => {
              event.preventDefault()
              void confirm()
            }}
          >
            Delete all chats
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
