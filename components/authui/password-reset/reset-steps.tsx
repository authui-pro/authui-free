"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

import { StepHeader } from "../shared/auth-step"
import { errorOf } from "../shared/flow-errors"

// Copyright (c) 2026 AuthUI · shared file ac02dba9 · MIT License · https://authui.pro/license

/**
 * Throw `new ResetError("invalid-token")` from `onReset` when the server says the link's token is
 * no good (better-auth `INVALID_TOKEN`: used or expired, it can't tell which): the page then
 * offers a new link.
 */
export class ResetError extends Error {
  constructor(
    readonly reason: "invalid-token",
    message = "This reset link no longer works.",
  ) {
    super(message)
    this.name = "ResetError"
  }
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const LINK = "text-foreground underline underline-offset-4"

const UNITS = [
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
] as const

/** A lifetime in seconds as words: 3600 → "1 hour", 900 → "15 minutes". */
export function durationText(seconds: number) {
  for (const [unit, size] of UNITS)
    if (seconds >= size && (seconds % size === 0 || unit === "minute")) {
      const count = Math.round(seconds / size)
      return `${String(count)} ${unit}${count === 1 ? "" : "s"}`
    }
  return `${String(seconds)} seconds`
}

/** A form step's header: the logo, the title and one sentence. Centered in a card, left in a split. */
export function FormHeader({
  logo,
  title,
  children,
  align,
}: {
  logo?: ReactNode
  title: ReactNode
  children?: ReactNode
  align: "center" | "start"
}) {
  return (
    <header
      className={cn(
        "grid gap-1.5",
        align === "center" ? "justify-items-center text-center" : "justify-items-start text-left",
      )}
    >
      {logo && <div className="mb-2">{logo}</div>}
      <h1
        className={cn("font-semibold tracking-tight", align === "center" ? "text-xl" : "text-2xl")}
      >
        {title}
      </h1>
      {children && <p className="text-muted-foreground text-sm text-balance">{children}</p>}
    </header>
  )
}

/** The message above a form's button (anything that isn't about one field). */
export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="border-destructive/30 bg-destructive/5 text-destructive rounded-md border px-3 py-2 text-sm"
    >
      {children}
    </p>
  )
}

/**
 * "Forgot your password?": the email, then `onSubmit` sends the link or code. Never says whether
 * the address has an account.
 */
export function RequestForm({
  logo,
  align,
  sends,
  defaultEmail,
  providerHint = false,
  onSubmit,
  onBack,
}: {
  logo?: ReactNode
  align: "center" | "start"
  /** What the email carries. */
  sends: "link" | "code"
  defaultEmail?: string
  /** A line for people who signed up with a provider (static: it never looks the account up). */
  providerHint?: boolean
  /** Sends the email. Throw `FieldError("email", …)` for the field, any `Error` for the form. */
  onSubmit: (email: string) => Promise<void> | void
  /** "Back to sign in". */
  onBack: () => void
}) {
  const id = useId()
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const email = String(new FormData(form).get("email") ?? "").trim()
    setFormError(null)
    if (!EMAIL_PATTERN.test(email)) {
      setFieldError("Enter a valid email address, like you@example.com.")
      const field = form.elements.namedItem("email")
      if (field instanceof HTMLElement) field.focus()
      return
    }
    setFieldError(null)
    setPending(true)
    try {
      await onSubmit(email)
    } catch (caught) {
      const error = errorOf(caught, "We couldn't send the email. Try again in a minute.")
      if (error.field === "email") setFieldError(error.message)
      else setFormError(error.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-6" noValidate>
      <FormHeader logo={logo} align={align} title="Forgot your password?">
        Enter your email and we&apos;ll send you a {sends} to reset it.
      </FormHeader>
      {formError && <FormAlert>{formError}</FormAlert>}
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor={`${id}-email`}>Email</Label>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={254}
            defaultValue={defaultEmail}
            required
            aria-invalid={fieldError ? true : undefined}
            aria-describedby={
              [fieldError && `${id}-email-error`, providerHint && `${id}-email-hint`]
                .filter(Boolean)
                .join(" ") || undefined
            }
          />
          {fieldError && (
            <p id={`${id}-email-error`} role="alert" className="text-destructive text-sm">
              {fieldError}
            </p>
          )}
          {providerHint && (
            <p id={`${id}-email-hint`} className="text-muted-foreground text-xs">
              Signed up with a provider? A reset adds a password to the same account.
            </p>
          )}
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : sends === "link" ? "Send reset link" : "Send reset code"}
        </Button>
      </div>
      <p
        className={cn(
          "text-muted-foreground text-sm",
          align === "center" ? "text-center" : "text-left",
        )}
      >
        Remembered it?{" "}
        <button type="button" onClick={onBack} className={LINK}>
          Back to sign in
        </button>
      </p>
    </form>
  )
}

/**
 * A state screen (done, expired, too many tries): picture, title, one or two sentences, then the
 * way forward. With `askEmail` it asks for the address first, because the page doesn't know it.
 */
export function ResetNotice({
  art,
  title,
  children,
  askEmail = false,
  defaultEmail,
  action,
  onBack,
}: {
  art: ReactNode
  title: string
  children: ReactNode
  askEmail?: boolean
  defaultEmail?: string
  /** The main button. Throw an `Error` to show its message. */
  action: { label: string; pending: string; run: (email: string) => Promise<void> | void }
  /** "Back to sign in", when the screen offers it. */
  onBack?: () => void
}) {
  const id = useId()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = askEmail
      ? String(new FormData(event.currentTarget).get("email") ?? "").trim()
      : ""
    if (askEmail && !EMAIL_PATTERN.test(email)) {
      setError("Enter a valid email address, like you@example.com.")
      return
    }
    setError(null)
    setPending(true)
    try {
      await action.run(email)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-5 text-center" noValidate>
      <StepHeader art={art} title={title}>
        {children}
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
            defaultValue={defaultEmail}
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
          {pending ? action.pending : action.label}
        </Button>
        {onBack && (
          <Button type="button" variant="ghost" onClick={onBack}>
            Back to sign in
          </Button>
        )}
      </div>
    </form>
  )
}
