"use client"

import { useId, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { MagicLinkArt } from "../illustrations/magic-link-art"
import { ResetPasswordArt } from "../illustrations/reset-password-art"

// Copyright (c) 2026 AuthUI · sign-in 1.2.0 · MIT License · https://authui.pro/license

/**
 * "Forgot password?": ask for the email, send the reset link (`onReset`), then say where it went.
 * The link itself, and the page it opens, are your app's.
 */
export function ResetPassword({
  email: initialEmail,
  onReset,
  onBack,
}: {
  /** Whatever was in the sign-in form's email field. */
  email: string
  onReset: (email: string) => Promise<void> | void
  onBack: () => void
}) {
  const id = useId()
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function send(email: string) {
    setError(null)
    setPending(true)
    try {
      await onReset(email)
      setSentTo(email)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't send the link. Try again.")
    } finally {
      setPending(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim()
    void send(email)
  }

  if (sentTo !== null)
    return <Sent email={sentTo} onResend={() => send(sentTo)} onBack={onBack} error={error} />

  return (
    <form onSubmit={submit} className="grid gap-6">
      <header className="grid gap-1.5 text-center">
        <ResetPasswordArt className="text-foreground mx-auto h-auto w-full max-w-36" />
        <h1 className="text-lg font-semibold tracking-tight">Reset your password</h1>
        <p className="text-muted-foreground text-sm">
          Enter your email and we&apos;ll send you a link to choose a new one.
        </p>
      </header>
      <div className="grid gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-email`}>Email</Label>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            maxLength={254}
            defaultValue={initialEmail}
            required
          />
        </div>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          Send reset link
        </Button>
        <Button type="button" variant="ghost" onClick={onBack}>
          Back to sign in
        </Button>
      </div>
    </form>
  )
}

function Sent({
  email,
  onResend,
  onBack,
  error,
}: {
  email: string
  onResend: () => Promise<void> | void
  onBack: () => void
  error: string | null
}) {
  async function resend() {
    await onResend()
  }

  return (
    <div className="grid gap-6 text-center">
      <header className="grid justify-items-center gap-3">
        <MagicLinkArt className="text-foreground mx-auto h-auto w-full max-w-36" />
        <h1 className="text-lg font-semibold tracking-tight">Check your email</h1>
        <p className="text-muted-foreground text-sm">
          If <span className="text-foreground font-medium">{email}</span> has an account, a link to
          reset its password is on its way.
        </p>
      </header>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="grid gap-2">
        <Button type="button" variant="outline" onClick={() => void resend()}>
          Resend link
        </Button>
        <Button type="button" variant="ghost" onClick={onBack}>
          Back to sign in
        </Button>
      </div>
    </div>
  )
}
