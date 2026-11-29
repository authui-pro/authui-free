"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { CodeSentInboxArt } from "../illustrations/code-sent-inbox-art"
import { SuccessToastsArt } from "../illustrations/success-toasts-art"

import { useFieldErrors } from "./field-errors"
import { errorOf } from "./form-error"
import { OAuthButtons } from "./oauth-buttons"
import { PasswordField } from "./password-field"
import { VerifyEmail } from "./verify-email"

// Copyright (c) 2026 AuthUI · sign-up 1.0.0 · MIT License · https://authui.pro/license

/** The providers shown, in order. */
const PROVIDERS = ["google", "github"] as const

/** One of the providers shown. */
export type OAuthProvider = (typeof PROVIDERS)[number]

export interface SignUpValues {
  name: string
  email: string
  password: string
}

export interface SignUpProps {
  /**
   * Creates the account
   * and emails the 6-digit code; the card then asks for it
   * . Throw `new FieldError("email", "…")` to put a message under a field (an email already
   * taken), any other `Error` to show it above the button.
   */
  onSubmit: (values: SignUpValues) => Promise<void> | void
  /** Checks the code. Throw an `Error` with the message to show (wrong or expired code). */
  onVerifyCode: (email: string, code: string) => Promise<void> | void
  /** Sends the code or link again. */
  onResend: (email: string) => Promise<void> | void
  /** Starts the OAuth redirect for a provider. */
  onOAuth: (provider: OAuthProvider) => void
  /** Your logo, above the title. */
  logo: ReactNode
  /** Your product's name, in "Welcome to …". */
  productName: string
  signInHref: string
  termsHref: string
  privacyHref: string
  /** The last screen's "Go to dashboard". */
  onContinue: () => void
  /** Links on the last screen, e.g. "Create your first project". */
  nextSteps?: readonly { label: string; href: string }[]
}

type Step =
  { at: "form" } | { at: "verify"; email: string; name: string } | { at: "done"; name: string }

const LINK = "text-foreground underline underline-offset-4"

/**
 * Sign up in one card: providers, name, email, password, consent; then
 * the code from the email,
 * and a welcome. Validation here is what the browser does plus a few hints; validate again on
 * the server.
 */
export function SignUp(props: SignUpProps) {
  const [step, setStep] = useState<Step>({ at: "form" })

  if (step.at === "verify") {
    const { email, name } = step
    return (
      <Card>
        <VerifyEmail
          email={email}
          resendCooldown
          art={<CodeSentInboxArt compact />}
          onVerify={async (code) => {
            await props.onVerifyCode(email, code)
            setStep({ at: "done", name })
          }}
          onResend={() => props.onResend(email)}
          onBack={() => setStep({ at: "form" })}
        />
      </Card>
    )
  }
  if (step.at === "done") return <Card>{welcome(props, step.name)}</Card>
  return (
    <Card>
      <Details
        {...props}
        onCreated={(values) => {
          setStep({ at: "verify", email: values.email, name: firstName(values) })
        }}
      />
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

/** The first name, for "Welcome to …, Ada". */
function firstName(values: SignUpValues): string {
  return values.name.split(" ")[0] ?? ""
}

function welcome(props: SignUpProps, name: string) {
  return (
    <div className="grid gap-5 text-center">
      <header className="grid justify-items-center gap-1.5">
        <div className="mb-2 w-full">
          <SuccessToastsArt />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">
          Welcome to {props.productName}
          {name ? `, ${name}` : ""}
        </h1>
        <p className="text-muted-foreground text-sm">
          Your account is ready. Here&apos;s where most people start.
        </p>
      </header>
      {props.nextSteps && props.nextSteps.length > 0 && (
        <ul className="grid gap-2 text-left">
          {props.nextSteps.map((next) => (
            <li key={next.href}>
              <a
                href={next.href}
                className="hover:bg-accent focus-visible:ring-ring/50 flex items-center justify-between rounded-md border px-3 py-2.5 text-sm outline-none focus-visible:ring-[3px]"
              >
                {next.label}
                <span aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <Button type="button" onClick={props.onContinue}>
        Go to dashboard
      </Button>
    </div>
  )
}

function Details({
  onCreated,
  ...props
}: SignUpProps & { onCreated: (values: SignUpValues) => void }) {
  const id = useId()
  const { setErrors, message, invalid, failed } = useFieldErrors(id)
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (key: string) => String(data.get(key) ?? "").trim()
    const values: SignUpValues = {
      name: text("name"),
      email: text("email"),
      password: String(data.get("password") ?? ""),
    }
    const found: Record<string, string> = {}
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) return
    setPending(true)
    try {
      await props.onSubmit(values)
      onCreated(values)
    } catch (caught) {
      const error = errorOf(caught, "We couldn't create your account. Try again.")
      if (error.field) setErrors({ [error.field]: error.message })
      else setFormError(error.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-6" noValidate={false}>
      <header className="grid justify-items-center gap-1.5 text-center">
        <div className="mb-2">{props.logo}</div>
        <h1 className="text-xl font-semibold tracking-tight">Create your account</h1>
        <p className="text-muted-foreground text-sm">Start building in minutes.</p>
      </header>
      {formError && (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/5 text-destructive rounded-md border px-3 py-2 text-sm"
        >
          {formError}
        </p>
      )}
      <div className="grid gap-4">
        <OAuthButtons providers={PROVIDERS} onOAuth={props.onOAuth} />
        <div className="grid gap-2">
          <Label htmlFor={`${id}-name`}>Name</Label>
          <Input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            placeholder="Ada Lovelace"
            maxLength={100}
            required
            {...invalid("name")}
          />
          {message("name")}
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-email`}>Email</Label>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            maxLength={254}
            required
            {...invalid("email")}
          />
          {message("email")}
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-password`}>Password</Label>
          <PasswordField
            id={`${id}-password`}
            name="password"
            placeholder="12+ characters"
            required
            invalid={failed("password")}
            reveal
            requirements
          />
          {message("password")}
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Creating account…" : "Create account"}
        </Button>
        <p className="text-muted-foreground text-center text-xs text-balance">
          By signing up, you agree to our{" "}
          <a href={props.termsHref} className={LINK}>
            Terms
          </a>{" "}
          and{" "}
          <a href={props.privacyHref} className={LINK}>
            Privacy Policy
          </a>
          .
        </p>
      </div>
      <p className="text-muted-foreground text-center text-sm">
        Already have an account?{" "}
        <a href={props.signInHref} className={LINK}>
          Sign in
        </a>
      </p>
    </form>
  )
}
