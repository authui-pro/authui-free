"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { CodeExpiredUiArt } from "../illustrations/code-expired-ui-art"
import { EmailVerifiedUiArt } from "../illustrations/email-verified-ui-art"
import { VerifyEmailCodeUiArt } from "../illustrations/verify-email-code-ui-art"
import { VerifyTooManyUiArt } from "../illustrations/verify-too-many-ui-art"
import { AuthCard, ResendLine, StepHeader } from "../shared/auth-step"
import { CodeInput } from "../shared/code-input"
import { CodeError, codeMessage, errorOf, RateLimitError } from "../shared/flow-errors"
import { useResendCooldown } from "../shared/use-resend-cooldown"

// Copyright (c) 2026 AuthUI · verify 1.0.0 · MIT License · https://authui.pro/license

export interface VerifyProps {
  /**
   * The email being verified, from the session or your server. Without it the card asks for it
   * first. Shown as is and passed back to `onResend`.
   */
  contact?: string
  /**
   * Checks the code. Throw `new CodeError("invalid", { attemptsLeft })` for a wrong code (shown
   * under the boxes), `"expired"` or `"too-many"` for their screens; any other `Error` shows its
   * message.
   */
  onVerify: (code: string) => Promise<void> | void
  /**
   * Sends a new code or link to `contact`. Throw `new FieldError("contact", "…")` for a message under the field, a
   * `RateLimitError` (or any `Error`) to show its message.
   */
  onResend: (contact: string) => Promise<void> | void
  /** "Use a different email / number": takes the person to where they can change it. */
  onChangeContact: () => void
  /** Leaves the page: "Continue" once verified. */
  onContinue: () => void
  /** How long a code or link works, in seconds, as your server sets it. Without it: "soon". */
  expiresIn?: number
  /** Number of boxes (6 by default). */
  codeLength?: number
  /** `"alphanumeric"` for codes from your own `generateOTP`. */
  pattern?: "digits" | "alphanumeric"
  /** Your logo, above the form that asks for the address. */
  logo: ReactNode
}

type Step =
  | { at: "ask" }
  | { at: "code"; contact: string; typed: boolean }
  | { at: "expired"; contact: string; typed: boolean }
  | { at: "too-many"; contact: string; typed: boolean }
  | { at: "done"; contact?: string }

const COPY = {
  title: "Verify your email",
  field: "Email",
  placeholder: "you@example.com",
  verify: "Verify email",
  change: "Use a different email",
  confirmed: "Your email is confirmed.",
}

/** "300" → "5 minutes". */
function duration(seconds: number) {
  const [count, unit] =
    seconds % 86400 === 0
      ? [seconds / 86400, "day"]
      : seconds % 3600 === 0
        ? [seconds / 3600, "hour"]
        : seconds % 60 === 0
          ? [seconds / 60, "minute"]
          : [seconds, "second"]
  return `${String(count)} ${unit}${count === 1 ? "" : "s"}`
}

function firstStep(props: VerifyProps): Step {
  return props.contact ? { at: "code", contact: props.contact, typed: false } : { at: "ask" }
}

/**
 * Confirms an email (a code, or the page its link opens) or a phone number (an SMS code). Expired
 * and failed codes or links get their own screen with a way forward; the copy never says whether
 * an address has an account.
 */
export function Verify(props: VerifyProps) {
  const [step, setStep] = useState<Step>(() => firstStep(props))
  const change = (typed: boolean) => (typed ? setStep({ at: "ask" }) : props.onChangeContact())

  if (step.at === "ask")
    return (
      <AuthCard>
        <AskContact
          logo={props.logo}
          onSend={async (contact) => {
            await props.onResend(contact)
            setStep({ at: "code", contact, typed: true })
          }}
        />
      </AuthCard>
    )

  if (step.at === "code") {
    const { contact, typed } = step
    return (
      <AuthCard>
        <EnterCode
          contact={contact}
          typed={typed}
          length={props.codeLength ?? 6}
          pattern={props.pattern ?? "digits"}
          onVerify={props.onVerify}
          onResend={() => props.onResend(contact)}
          onResult={(result) =>
            setStep(result === "done" ? { at: "done", contact } : { at: result, contact, typed })
          }
          onChange={() => change(typed)}
        />
      </AuthCard>
    )
  }
  if (step.at === "expired" || step.at === "too-many") {
    const { contact, typed } = step
    const lifetime = props.expiresIn
      ? `after ${duration(props.expiresIn)}`
      : "soon after they're sent"
    const art = step.at === "expired" ? <CodeExpiredUiArt /> : <VerifyTooManyUiArt />
    return (
      <AuthCard>
        <SendAgain
          art={art}
          title={step.at === "expired" ? "This code has expired" : "Too many tries"}
          body={
            step.at === "expired"
              ? `Codes expire ${lifetime}. We can send you a new one.`
              : "Wait a few minutes, then ask for a new code."
          }
          label="Send a new code"
          onSend={async () => {
            await props.onResend(contact)
            setStep({ at: "code", contact, typed })
          }}
          onChange={() => change(typed)}
        />
      </AuthCard>
    )
  }
  return (
    <AuthCard>
      <Verified contact={step.contact} onContinue={props.onContinue} />
    </AuthCard>
  )
}

/* ---------------------------------------------------------------- Steps */

/** A quick check for typos; the server decides what a valid address is. */
const VALID = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** No address known yet: ask for it and send the first code or link. */
function AskContact({
  logo,
  onSend,
}: {
  logo?: ReactNode
  onSend: (contact: string) => Promise<void>
}) {
  const id = useId()
  const [error, setError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const contact = String(new FormData(event.currentTarget).get("contact") ?? "").trim()
    setFormError(null)
    if (!VALID.test(contact)) {
      setError("Enter a valid email address, like name@example.com.")
      return
    }
    setError(null)
    setPending(true)
    try {
      await onSend(contact)
    } catch (caught) {
      const failure = errorOf(caught, "We couldn't send it. Try again.")
      if (failure.field === "contact") setError(failure.message)
      else setFormError(failure.message)
      setPending(false)
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-6" noValidate>
      <StepHeader art={logo} title={COPY.title}>
        Enter your email and we&apos;ll send you a code.
      </StepHeader>
      {formError && (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/5 text-destructive rounded-md border px-3 py-2 text-sm"
        >
          {formError}
        </p>
      )}
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor={`${id}-contact`}>{COPY.field}</Label>
          <Input
            id={`${id}-contact`}
            name="contact"
            type="email"
            autoComplete="email"
            placeholder={COPY.placeholder}
            maxLength={254}
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-contact-error` : undefined}
          />
          {error && (
            <p id={`${id}-contact-error`} role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send code"}
        </Button>
      </div>
    </form>
  )
}

/** Who the code went to: an address from your app, or one typed here (no account confirmed). */
function SentTo({ contact, typed, what }: { contact: string; typed: boolean; what: string }) {
  const value = <span className="text-foreground font-medium">{contact}</span>
  return typed ? (
    <>
      If {value} belongs to an account, we sent it {what}.
    </>
  ) : (
    <>
      We sent {what} to {value}.
    </>
  )
}

function EnterCode({
  contact,
  typed,
  length,
  pattern,
  onVerify,
  onResend,
  onResult,
  onChange,
}: {
  contact: string
  typed: boolean
  length: number
  pattern: "digits" | "alphanumeric"
  onVerify: (code: string) => Promise<void> | void
  onResend: () => Promise<void> | void
  onResult: (result: "done" | "expired" | "too-many") => void
  onChange?: () => void
}) {
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  // A new key after a wrong code: the boxes come back empty and focused.
  const [attempt, setAttempt] = useState(0)
  const cooldown = useResendCooldown(30)
  const kind = pattern === "digits" ? "digit" : "character"

  async function verify(value: string) {
    if (pending) return
    setError(null)
    setPending(true)
    try {
      await onVerify(value)
      onResult("done")
    } catch (caught) {
      setPending(false)
      if (caught instanceof CodeError && caught.reason !== "invalid") return onResult(caught.reason)
      setError(
        caught instanceof CodeError
          ? codeMessage(caught)
          : caught instanceof Error
            ? caught.message
            : "That code didn't work. Check it and try again.",
      )
      setCode("")
      setAttempt((now) => now + 1)
    }
  }

  async function resend() {
    setError(null)
    try {
      await onResend()
      cooldown.restart()
    } catch (caught) {
      if (caught instanceof RateLimitError) cooldown.restart(caught.retryAfter)
      setError(errorOf(caught, "We couldn't send a new code.").message)
    }
  }

  return (
    <form
      className="grid gap-5 text-center"
      onSubmit={(event) => {
        event.preventDefault()
        if (code.length === length) void verify(code)
      }}
    >
      <StepHeader
        art={<VerifyEmailCodeUiArt />}
        title={COPY.title}
      >
        <SentTo contact={contact} typed={typed} what={`a ${String(length)}-${kind} code`} />
      </StepHeader>
      <div className="grid justify-items-center gap-2">
        <CodeInput
          key={attempt}
          value={code}
          onChange={setCode}
          onComplete={(value) => void verify(value)}
          length={length}
          pattern={pattern}
          disabled={pending}
          invalid={error !== null}
          label={`${String(length)}-${kind} code`}
        />
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </div>
      <div className="grid gap-2">
        <Button type="submit" disabled={pending || code.length < length}>
          {pending ? "Checking…" : COPY.verify}
        </Button>
        {onChange && (
          <Button type="button" variant="ghost" onClick={onChange}>
            {COPY.change}
          </Button>
        )}
      </div>
      <ResendLine left={cooldown.left} onResend={() => void resend()} />
    </form>
  )
}

/** A code or link that can't be used: send a new one (asking for the email if needed). */
function SendAgain({
  art,
  title,
  body,
  label,
  askEmail = false,
  onSend,
  onChange,
}: {
  art: ReactNode
  title: string
  body: ReactNode
  label: string
  askEmail?: boolean
  onSend: (email?: string) => Promise<void>
  onChange?: () => void
}) {
  const id = useId()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = askEmail
      ? String(new FormData(event.currentTarget).get("email") ?? "").trim()
      : undefined
    if (email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address, like name@example.com.")
      return
    }
    setError(null)
    setPending(true)
    try {
      await onSend(email)
    } catch (caught) {
      setError(errorOf(caught, "We couldn't send it. Try again.").message)
      setPending(false)
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-5 text-center" noValidate>
      <StepHeader art={art} title={title}>
        {body}
      </StepHeader>
      {askEmail && (
        <div className="grid gap-2 text-left">
          <Label htmlFor={`${id}-email`}>Email</Label>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={254}
            required
            aria-invalid={error ? true : undefined}
          />
        </div>
      )}
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="grid gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : label}
        </Button>
        {onChange && (
          <Button type="button" variant="ghost" onClick={onChange}>
            {COPY.change}
          </Button>
        )}
      </div>
    </form>
  )
}

function Verified({ contact, onContinue }: { contact?: string; onContinue: () => void }) {
  return (
    <div className="grid gap-5 text-center">
      <StepHeader
        art={<EmailVerifiedUiArt />}
        title="You're verified"
      >
        {contact ? (
          <>
            <span className="text-foreground font-medium">{contact}</span> is confirmed.
          </>
        ) : (
          COPY.confirmed
        )}
      </StepHeader>
      <Button type="button" onClick={onContinue}>
        Continue
      </Button>
    </div>
  )
}
