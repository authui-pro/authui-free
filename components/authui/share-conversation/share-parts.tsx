"use client"

import { useEffect, useState, type ReactNode } from "react"

import { CheckIcon, CopyIcon } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"

// Copyright (c) 2026 AuthUI · shared file 589b6d92 · MIT License · https://authui.pro/license

/** The link in a read-only field and a Copy button that says "Copied" for two seconds. */
export function CopyLinkBar({
  url,
  defaultCopied = false,
  className,
}: {
  url: string
  /** Start as "Copied" (the link was copied when it was made). */
  defaultCopied?: boolean
  className?: string
}) {
  const [copied, setCopied] = useState(defaultCopied)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <div className={cn("flex gap-2", className)}>
      <Input
        readOnly
        value={url}
        aria-label="Share link"
        className="min-w-0 flex-1 font-mono text-[13px]"
      />
      <Button
        type="button"
        variant="outline"
        className={cn(copied && "text-emerald-700 dark:text-emerald-400")}
        onClick={() => {
          void navigator.clipboard.writeText(url).then(() => setCopied(true))
        }}
      >
        {copied ? (
          <CheckIcon />
        ) : (
          <CopyIcon />
        )}
        {copied ? "Copied" : "Copy"}
      </Button>
      <span className="sr-only" role="status">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  )
}

/** Text with `[placeholders]` drawn as muted mono pills (hidden personal data). */
export function RedactedText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/).map((part, index) =>
        /^\[[^\]]+\]$/.test(part) ? (
          <span
            key={index}
            className="bg-muted text-muted-foreground rounded px-1 font-mono text-xs font-medium"
          >
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}

/**
 * "Revoke this link?": an alert dialog with a picture; Revoke link runs `onRevoke` and, when it
 * worked, `onRevoked`.
 */
export function RevokeLinkDialog({
  open,
  art,
  title,
  description,
  onCancel,
  onRevoke,
  onRevoked,
}: {
  open: boolean
  art?: ReactNode
  title: string
  description: ReactNode
  onCancel: () => void
  onRevoke: () => AiResult
  onRevoked: () => void
}) {
  const revoke = useAiAction()
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <AlertDialogContent className="sm:max-w-md">
        {art}
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="break-words">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <ErrorText error={revoke.error} />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={revoke.pending}
            onClick={() => {
              void revoke.run(onRevoke).then((ok) => {
                if (ok) onRevoked()
              })
            }}
          >
            Revoke link
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
