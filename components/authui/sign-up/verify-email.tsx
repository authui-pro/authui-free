"use client"

import { useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp"

import { useResendCooldown } from "./use-resend-cooldown"

// Copyright (c) 2026 AuthUI · shared file 94891cdd · MIT License · https://authui.pro/license

const LENGTH = 6

/**
 * The code step: "Enter the 6-digit code we sent to …". Submits as soon as all digits are in;
 * a wrong code shows its error under the boxes and clears them.
 */
export function VerifyEmail({
  email,
  art,
  title = "Verify your email",
  submitLabel = "Verify email",
  onVerify,
  onResend,
  onBack,
  backLabel = "Use a different email",
  resendCooldown = false,
}: {
  email: string
  /** The step's picture (or its icon when illustrations are off). */
  art: ReactNode
  title?: string
  submitLabel?: string
  /** Throw an `Error` to show its message (a wrong or expired code). */
  onVerify: (code: string) => Promise<void> | void
  onResend: () => Promise<void> | void
  onBack: () => void
  backLabel?: string
  /** "Resend" waits 30 seconds after each send. */
  resendCooldown?: boolean
}) {
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  // Without the cooldown it starts at 0 and never runs.
  const cooldown = useResendCooldown(resendCooldown ? 30 : 0)

  async function verify(value: string) {
    setError(null)
    setPending(true)
    try {
      await onVerify(value)
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "That code doesn't match. Check the latest email and try again.",
      )
      setCode("")
    } finally {
      setPending(false)
    }
  }

  async function resend() {
    setError(null)
    try {
      await onResend()
      cooldown.restart()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't send a new code.")
    }
  }

  return (
    <form
      className="grid gap-5 text-center"
      onSubmit={(event) => {
        event.preventDefault()
        if (code.length === LENGTH) void verify(code)
      }}
    >
      <header className="grid justify-items-center gap-1.5">
        <div className="mb-2 w-full">{art}</div>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground text-sm text-balance">
          Enter the 6-digit code we sent to{" "}
          <span className="text-foreground font-medium">{email}</span>
        </p>
      </header>
      <div className="grid justify-items-center gap-2">
        <InputOTP
          maxLength={LENGTH}
          value={code}
          onChange={(value) => {
            setCode(value)
            if (value.length === LENGTH) void verify(value)
          }}
          disabled={pending}
          autoFocus
          aria-label="Verification code"
          aria-invalid={error ? true : undefined}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </div>
      <div className="grid gap-2">
        <Button type="submit" disabled={pending || code.length < LENGTH}>
          {pending ? "Checking…" : submitLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={onBack}>
          {backLabel}
        </Button>
      </div>
      <p className="text-muted-foreground flex justify-center gap-1 text-sm">
        <span>Didn&apos;t get it?</span>
        {cooldown.left > 0 ? (
          <span>Resend in {String(cooldown.left)}s</span>
        ) : (
          <button
            type="button"
            onClick={() => void resend()}
            className="text-foreground underline underline-offset-4"
          >
            Resend code
          </button>
        )}
      </p>
    </form>
  )
}
