"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

import { OtpArt } from "../illustrations/otp-art"

import type { SignInContact } from "./sign-in"
import { useResendCooldown } from "./use-resend-cooldown"

// Copyright (c) 2026 AuthUI · sign-in 1.2.0 · MIT License · https://authui.pro/license

const LENGTH = 6

/** Step two: the one-time code sent by email or SMS. Submits as soon as all digits are in. */
export function VerifyCode({
  contact,
  onVerify,
  onResend,
  onBack,
}: {
  contact: SignInContact
  onVerify: (code: string) => Promise<void> | void
  onResend: () => Promise<void> | void
  onBack: () => void
}) {
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const cooldown = useResendCooldown()

  async function verify(value: string) {
    setError(null)
    setPending(true)
    try {
      await onVerify(value)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That code didn't work. Try again.")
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
    <div className="grid gap-6 text-center">
      <header className="grid gap-1.5">
        <OtpArt className="text-foreground mx-auto h-auto w-full max-w-36" />
        <h1 className="text-lg font-semibold tracking-tight">Enter the code</h1>
        <p className="text-muted-foreground text-sm">
          We sent a {LENGTH}-digit code to{" "}
          <span className="text-foreground font-medium">{contact.value}</span>.
        </p>
      </header>

      <div className="grid justify-items-center gap-3">
        <InputOTP
          maxLength={LENGTH}
          value={code}
          disabled={pending}
          autoFocus
          aria-label="One-time code"
          onChange={(value) => {
            setCode(value)
            if (value.length === LENGTH) void verify(value)
          }}
        >
          <InputOTPGroup>
            {Array.from({ length: LENGTH }, (_, index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={cooldown.left > 0}
          onClick={() => void resend()}
        >
          {cooldown.left > 0 ? `Resend code in ${String(cooldown.left)}s` : "Resend code"}
        </Button>
        <Button type="button" variant="ghost" onClick={onBack}>
          {contact.channel === "phone" ? "Use a different number" : "Use a different email"}
        </Button>
      </div>
    </div>
  )
}
