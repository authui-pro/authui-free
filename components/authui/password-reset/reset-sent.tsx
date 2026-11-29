"use client"

import { useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"

import { StepHeader } from "../shared/auth-step"
import { RateLimitError } from "../shared/flow-errors"
import { useResendCooldown } from "../shared/use-resend-cooldown"

import { durationText } from "./reset-steps"

// Copyright (c) 2026 AuthUI · shared file 9f2fa72b · MIT License · https://authui.pro/license

/**
 * "Check your inbox": the reset link is on its way, if the address has an account (the page never
 * says whether it does). Offers to resend it and to use a different email.
 */
export function ResetSent({
  email,
  art,
  expiresIn,
  resendAfter,
  onResend,
  onBack,
}: {
  email: string
  art: ReactNode
  /** The link's lifetime in seconds; without it the copy says "soon". */
  expiresIn?: number
  /** Seconds "Resend link" waits after each send (0: no wait). */
  resendAfter: number
  onResend: () => Promise<void> | void
  /** "Use a different email". */
  onBack: () => void
}) {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const cooldown = useResendCooldown(resendAfter)

  async function resend() {
    setError(null)
    setPending(true)
    try {
      await onResend()
      cooldown.restart()
    } catch (caught) {
      if (caught instanceof RateLimitError) cooldown.restart(caught.retryAfter)
      setError(caught instanceof Error ? caught.message : "We couldn't send the link again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="grid gap-5 text-center">
      <StepHeader art={art} title="Check your inbox">
        If an account exists for <span className="text-foreground font-medium">{email}</span>, we
        sent a reset link.{" "}
        {expiresIn ? `It expires in ${durationText(expiresIn)}.` : "It expires soon."}
      </StepHeader>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="grid gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={pending || cooldown.left > 0}
          onClick={() => void resend()}
        >
          {cooldown.left > 0
            ? `Resend link in ${String(cooldown.left)}s`
            : pending
              ? "Sending…"
              : "Resend link"}
        </Button>
        <Button type="button" variant="ghost" onClick={onBack}>
          Use a different email
        </Button>
      </div>
    </div>
  )
}
