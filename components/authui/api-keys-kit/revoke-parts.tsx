"use client"

import { useState } from "react"

import { CheckIcon, LoaderCircleIcon, InfoIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

import { InlineCode } from "../api-kit/status-badge"
import { useApiAction, type ApiResult } from "../api-kit/use-api-action"

// Copyright (c) 2026 AuthUI · shared file 2eb916fa · MIT License · https://authui.pro/license

/**
 * The state of a revoke confirmation: the typed name (`matched` once it equals `name`, always
 * when `typedConfirm` is off), the pending revoke and its error. `change` is the dialog's
 * `onOpenChange` (ignored while revoking; closing clears the field); `revoke` calls `onRevoke`,
 * closes on success and then calls `onRevoked`.
 */
export function useRevoke({
  name,
  typedConfirm = true,
  onOpenChange,
  onRevoke,
  onRevoked,
}: {
  name: string
  typedConfirm?: boolean
  onOpenChange: (open: boolean) => void
  onRevoke: () => ApiResult
  onRevoked?: () => void
}) {
  const [typed, setTyped] = useState("")
  const { pending, error, setError, run } = useApiAction()
  const matched = !typedConfirm || typed.trim() === name

  function change(next: boolean) {
    if (pending) return
    if (!next) {
      setTyped("")
      setError(null)
    }
    onOpenChange(next)
  }

  async function revoke() {
    if (!(await run(onRevoke))) return
    setTyped("")
    onOpenChange(false)
    onRevoked?.()
  }

  return { typed, setTyped, matched, pending, error, change, revoke }
}

/** "Type Production server to confirm": the field, with a green check once it matches. */
export function TypedConfirm({
  id,
  name,
  value,
  onChange,
  matched,
  disabled,
  className,
}: {
  id: string
  name: string
  value: string
  onChange: (value: string) => void
  matched: boolean
  disabled?: boolean
  className?: string
}) {
  return (
    <div className={cn("grid gap-2", className)}>
      <Label htmlFor={id}>
        Type <InlineCode>{name}</InlineCode> to confirm
      </Label>
      <div className="relative">
        <Input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          className="pr-9"
        />
        {matched && (
          <CheckIcon aria-label="Matches" className="absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-emerald-700 dark:text-emerald-400" />
        )}
      </div>
    </div>
  )
}

const SOLID_RED =
  "bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive/60 dark:hover:bg-destructive/70"

/** The solid red "Revoke key" button, "Revoking…" with a spinner while pending. */
export function RevokeButton({
  pending,
  disabled,
  onClick,
  className,
}: {
  pending: boolean
  disabled?: boolean
  onClick: () => void
  className?: string
}) {
  return (
    <Button
      type="button"
      disabled={disabled || pending}
      onClick={onClick}
      className={cn(SOLID_RED, className)}
    >
      {pending && (
        <LoaderCircleIcon className="size-4 animate-spin" />
      )}
      {pending ? "Revoking…" : "Revoke key"}
    </Button>
  )
}

/** "Create and deploy a replacement first. Roll instead" with an info icon. */
export function RollInstead({
  onRoll,
  disabled,
  className,
}: {
  /** Close the revoke dialog, then open your Roll key dialog. */
  onRoll: () => void
  disabled?: boolean
  className?: string
}) {
  return (
    <p className={cn("flex items-start gap-2 text-[13px]", className)}>
      <InfoIcon className="text-muted-foreground mt-0.5 size-4 flex-none" />
      <span>
        Create and deploy a replacement first.{" "}
        <Button
          type="button"
          variant="link"
          disabled={disabled}
          onClick={onRoll}
          className="text-foreground h-auto p-0 text-[13px] font-medium underline underline-offset-3"
        >
          Roll instead
        </Button>
      </span>
    </p>
  )
}
