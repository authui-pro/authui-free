"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"

import { MagicLinkArt } from "../illustrations/magic-link-art"

// Copyright (c) 2026 AuthUI · sign-in 1.2.0 · MIT License · https://authui.pro/license

/** Step two with a magic link: tell the user where it went; they finish in the email. */
export function CheckEmail({
  email,
  onResend,
  onBack,
}: {
  email: string
  onResend: () => Promise<void> | void
  onBack: () => void
}) {
  const [notice, setNotice] = useState<string | null>(null)
  async function resend() {
    setNotice(null)
    try {
      await onResend()
      setNotice("We sent a new link.")
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "We couldn't send a new link.")
    }
  }

  return (
    <div className="grid gap-6 text-center">
      <header className="grid justify-items-center gap-3">
        <MagicLinkArt className="text-foreground mx-auto h-auto w-full max-w-36" />
        <h1 className="text-lg font-semibold tracking-tight">Check your email</h1>
        <p className="text-muted-foreground text-sm">
          We sent a sign-in link to <span className="text-foreground font-medium">{email}</span>. It
          works once and expires soon.
        </p>
      </header>

      {notice && (
        <p role="status" className="text-muted-foreground text-sm">
          {notice}
        </p>
      )}

      <div className="grid gap-2">
        <Button type="button" variant="outline" onClick={() => void resend()}>
          Resend link
        </Button>
        <Button type="button" variant="ghost" onClick={onBack}>
          Use a different email
        </Button>
      </div>
    </div>
  )
}
