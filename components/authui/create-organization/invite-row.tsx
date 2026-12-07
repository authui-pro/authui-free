"use client"

import { useState, type ReactNode } from "react"

import { Loader2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { ErrorText } from "../teams-kit/error-text"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { isEmail } from "./create-organization-data"

// Copyright (c) 2026 AuthUI · shared file d8514615 · MIT License · https://authui.pro/license

/**
 * "Invite teammates": an email field, an optional `role` control beside it and the send button.
 * Runs `onInvite(email)`; when it worked the field empties and `onSent(email)` hears it.
 * `footer` puts the button in a footer row after `secondary` (Back, Cancel), for dialogs.
 */
export function InviteRow({
  id,
  onInvite,
  onSent,
  role,
  label = "Invite teammates",
  submitLabel = "Invite",
  footer = false,
  secondary,
  disabled = false,
}: {
  id: string
  onInvite: (email: string) => TeamsResult
  onSent?: (email: string) => void
  role?: ReactNode
  label?: string
  submitLabel?: string
  footer?: boolean
  secondary?: ReactNode
  disabled?: boolean
}) {
  const [email, setEmail] = useState("")
  const action = useTeamsAction()
  const address = email.trim()

  async function send() {
    if (!isEmail(address)) {
      action.setError({ code: "invalid_email", message: `${address || "This"} isn’t an email.` })
      return
    }
    if (!(await action.run(() => onInvite(address)))) return
    setEmail("")
    onSent?.(address)
  }

  const button = (
    <Button
      type="submit"
      variant={footer ? "default" : "outline"}
      disabled={disabled || action.pending || !address}
    >
      {action.pending && (
        <Loader2Icon className="animate-spin" />
      )}
      {submitLabel}
    </Button>
  )

  return (
    <form
      noValidate
      className="grid gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        void send()
      }}
    >
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className={cn("flex gap-2", !footer && "max-sm:flex-wrap")}>
        <Input
          id={id}
          type="email"
          value={email}
          placeholder="name@example.com"
          autoComplete="off"
          disabled={disabled || action.pending}
          aria-invalid={action.error ? true : undefined}
          aria-describedby={action.error ? `${id}-error` : undefined}
          className="min-w-0 flex-1 max-sm:basis-full"
          onChange={(event) => {
            setEmail(event.target.value)
            if (action.error) action.setError(null)
          }}
        />
        {role}
        {!footer && button}
      </div>
      <ErrorText id={`${id}-error`} error={action.error} />
      {footer && (
        <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {secondary}
          {button}
        </div>
      )}
    </form>
  )
}
