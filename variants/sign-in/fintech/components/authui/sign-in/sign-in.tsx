"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"

import { KeyRoundIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { PasswordInput } from "./password-input"
import { ResetPassword } from "./reset-password"

// Copyright (c) 2026 AuthUI · sign-in 1.2.0 · MIT License · https://authui.pro/license
export interface SignInValues {
  name: string
  /** Set when the user chose a phone number instead of an email. */
  phone?: string
  email?: string
  password: string
}

export interface SignInProps {
  /**
   * The first step. Signs the user in or up — an account that doesn't exist yet is created.
   * Throw an `Error` to show its message on the form.
   */
  onSubmit: (values: SignInValues) => Promise<void> | void
  /** Starts a WebAuthn sign-in. */
  onPasskey: () => void
  /**
   * "Forgot password?": send a password reset link to this email. The card asks for the email and
   * shows "Check your email"; the link and the page it opens are your app's.
   */
  onResetPassword: (email: string) => Promise<void> | void
  /** Your logo, shown above the title. */
  logo: ReactNode
  termsHref: string
  privacyHref: string
  helpHref: string
  title?: ReactNode
  /** A message above the form, e.g. "Your session expired. Sign in again." */
  notice?: ReactNode
}

const LINK = "text-foreground underline underline-offset-4"
const ASIDE = "text-muted-foreground hover:text-foreground text-xs"

/**
 * One card for logging in and signing up. Validation here is only what the browser does
 * (`required`, `type`, `minLength`); validate again on the server.
 */
export function SignIn(props: SignInProps) {
  const [resetFor, setResetFor] = useState<string | null>(null)
  if (resetFor !== null) {
    return (
      <Card>
        <ResetPassword
          email={resetFor}
          onReset={props.onResetPassword}
          onBack={() => setResetFor(null)}
        />
      </Card>
    )
  }
  return (
    <Card>
      <Details {...props} onForgot={setResetFor} />
    </Card>
  )
}

function Card({ children }: { children: ReactNode }) {
  return (
    <div className="bg-card text-card-foreground w-full max-w-sm rounded-xl border p-6 shadow-sm sm:p-8">
      {children}
    </div>
  )
}

function Details({
  onSubmit,
  onPasskey,
  onForgot,
  logo,
  termsHref,
  privacyHref,
  helpHref,
  title = "Log in or sign up",
  notice,
}: SignInProps & {
  /** Opens the reset step with what is in the email field so far. */
  onForgot: (email: string) => void
}) {
  const id = useId()
  const [channel, setChannel] = useState<"email" | "phone">("email")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (key: string) => String(data.get(key) ?? "").trim()
    const values: SignInValues = {
      name: text("name"),
      ...(channel === "phone" ? { phone: text("phone") } : { email: text("email") }),
      password: String(data.get("password") ?? ""),
    }
    setError(null)
    setPending(true)
    try {
      await onSubmit(values)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-6">
      <header className="grid justify-items-center gap-4 text-center">
        {logo}
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
      </header>

      {notice && (
        <div role="status" className="bg-muted text-muted-foreground rounded-lg px-3 py-2 text-sm">
          {notice}
        </div>
      )}

      <div className="grid gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-name`}>Full name</Label>
          <Input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            placeholder="Ada Lovelace"
            maxLength={100}
            required
          />
        </div>

        {channel === "phone" ? (
          <div className="grid gap-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor={`${id}-phone`}>Phone number</Label>
              <button type="button" className={ASIDE} onClick={() => setChannel("email")}>
                Use email instead
              </button>
            </div>
            <Input
              id={`${id}-phone`}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+1 555 123 4567"
              maxLength={24}
              required
            />
          </div>
        ) : (
          <div className="grid gap-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor={`${id}-email`}>Email</Label>
              <button type="button" className={ASIDE} onClick={() => setChannel("phone")}>
                Use phone instead
              </button>
            </div>
            <Input
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              maxLength={254}
              required
            />
          </div>
        )}

        <div className="grid gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor={`${id}-password`}>Password</Label>
            <button
              type="button"
              className={ASIDE}
              onClick={(event) => {
                const email = event.currentTarget.form?.elements.namedItem("email")
                onForgot(email instanceof HTMLInputElement ? email.value : "")
              }}
            >
              Forgot password?
            </button>
          </div>
          <PasswordInput id={`${id}-password`} name="password" />
        </div>

        <div className="flex items-start gap-2.5 pt-1">
          <Checkbox id={`${id}-terms`} name="terms" required className="mt-0.5" />
          <Label htmlFor={`${id}-terms`} className="text-muted-foreground leading-snug font-normal">
            <span>
              I agree to the{" "}
              <a href={termsHref} className={LINK}>
                Terms of Service
              </a>{" "}
              and{" "}
              <a href={privacyHref} className={LINK}>
                Privacy Policy
              </a>
            </span>
          </Label>
        </div>

        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}

        <Button type="submit" className="mt-1" disabled={pending}>
          Continue
        </Button>
        <Button type="button" variant="outline" onClick={onPasskey}>
          <KeyRoundIcon />
          Continue with passkey
        </Button>
      </div>

      <p className="text-muted-foreground text-center text-sm">
        Having trouble logging in?{" "}
        <a
          href={helpHref}
          className="text-foreground font-medium underline-offset-4 hover:underline"
        >
          Get help
        </a>
      </p>

    </form>
  )
}
