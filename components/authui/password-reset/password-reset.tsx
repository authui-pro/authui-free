"use client"

import { useState, type ReactNode } from "react"

import { LinkExpiredInkArt } from "../illustrations/link-expired-ink-art"
import { PasswordUpdatedInkArt } from "../illustrations/password-updated-ink-art"
import { ResetInboxInkArt } from "../illustrations/reset-inbox-ink-art"
import { AuthCard } from "../shared/auth-step"
import { NewPassword, type PasswordRules } from "./new-password"
import { ResetSent } from "./reset-sent"
import { durationText, RequestForm, ResetError, ResetNotice } from "./reset-steps"

// Copyright (c) 2026 AuthUI · password-reset 1.0.0 · MIT License · https://authui.pro/license
export { ResetError }

/** What proves the reset: the token from the email's link, or the address and its code. */
export type ResetProof =
  | { token: string }
export type { PasswordRules }

export interface PasswordResetProps {
  /**
   * The token from the reset link (better-auth puts it in `?token=`): the page opens on the new
   * password. Without it the page asks for the email.
   */
  token?: string
  /** `?error=` from the reset link's redirect (e.g. `INVALID_TOKEN`): offers a new link. Never shown. */
  error?: string
  /** The account's address, when your app knows it (prefills the email, "For …" on the new password). */
  email?: string
  /** How long the link or code lasts, in seconds (better-auth: 3600 for a link). Without it: "soon". */
  expiresIn?: number
  /** Length limits of the new password (default 12–128); keep them at or above the server's. */
  passwordRules?: PasswordRules
  /**
   * Sends the reset
   * link (`authClient.requestPasswordReset({ email, redirectTo })`)
   * . Don't reveal whether the address has an account. Throw `RateLimitError` or any `Error` to
   * show its message.
   */
  onRequest: (email: string) => Promise<void> | void
  /**
   * Saves the new password
   * (`authClient.resetPassword({ newPassword, token })`). Throw `new ResetError("invalid-token")`
   * for `INVALID_TOKEN`
   * , `new FieldError("password", …)` for the password (too short, found in a breach).
   */
  onReset: (proof: ResetProof, password: string) => Promise<void> | void
  /** The last step's "Sign in". */
  onContinue: () => void
  /** "Back to sign in". */
  onBack: () => void
  /** Your logo, above the form steps' titles. */
  logo: ReactNode
  /** Seconds "Resend" waits after each send. */
  resendAfter?: number
}

type Step =
  | { at: "request" }
  | { at: "sent"; email: string }
  | { at: "link-expired" }
  | { at: "password"; token: string }
  | { at: "done" }

/**
 * Password reset in one card:
 * the email,
 * a link from the email, a new password, done. A link that no longer works (used or expired)
 * asks for the email again and sends a new one.
 * Never says whether an address has an account.
 */
export function PasswordReset({
  resendAfter = 30,
  ...props
}: PasswordResetProps) {
  const [step, setStep] = useState<Step>(
    props.token
      ? { at: "password", token: props.token }
      : props.error
        ? { at: "link-expired" }
        : { at: "request" },
  )
  const lasts = props.expiresIn ? `after ${durationText(props.expiresIn)}` : "soon"

  if (step.at === "sent")
    return (
      <AuthCard>
        <ResetSent
          email={step.email}
          expiresIn={props.expiresIn}
          resendAfter={resendAfter}
          art={<ResetInboxInkArt />}
          onResend={() => props.onRequest(step.email)}
          onBack={() => setStep({ at: "request" })}
        />
      </AuthCard>
    )
  if (step.at === "link-expired")
    return (
      <AuthCard>
        <ResetNotice
          art={<LinkExpiredInkArt />}
          title="This link no longer works"
          askEmail
          defaultEmail={props.email}
          action={{
            label: "Send a new link",
            pending: "Sending…",
            run: async (email) => {
              await props.onRequest(email)
              setStep({ at: "sent", email })
            },
          }}
          onBack={props.onBack}
        >
          Reset links work once and expire {lasts}. Enter your email to get a new one.
        </ResetNotice>
      </AuthCard>
    )
  if (step.at === "password") {
    return (
      <AuthCard>
        <NewPassword
          align="center"
          logo={props.logo}
          email={props.email}
          rules={props.passwordRules}
          reveal
          requirements
          confirm
          onSubmit={async (password) => {
            try {
              await props.onReset({ token: step.token }, password)
            } catch (caught) {
              if (caught instanceof ResetError) {
                setStep({ at: "link-expired" })
                return
              }
              throw caught
            }
            setStep({ at: "done" })
          }}
        />
      </AuthCard>
    )
  }
  if (step.at === "done")
    return (
      <AuthCard>
        <ResetNotice
          art={<PasswordUpdatedInkArt />}
          title="Password updated"
          action={{ label: "Sign in", pending: "Signing in…", run: props.onContinue }}
        >
          Sign in with your new password.
        </ResetNotice>
      </AuthCard>
    )
  return (
    <AuthCard>
      <RequestForm
        align="center"
        logo={props.logo}
        sends="link"
        defaultEmail={props.email}
        onSubmit={async (email) => {
          await props.onRequest(email)
          setStep({ at: "sent", email })
        }}
        onBack={props.onBack}
      />
    </AuthCard>
  )
}
