"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"

import { Building2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { CheckEmail } from "./check-email"
import { PROVIDER_LABELS, ProviderIcon, type OAuthProvider } from "./provider-icons"

// Copyright (c) 2026 AuthUI · sign-in 1.2.0 · MIT License · https://authui.pro/license
/** The OAuth buttons shown, in order. */
const PROVIDERS: readonly OAuthProvider[] = ["google", "microsoft"]

export interface SignInValues {
  name: string
  email?: string
}

/** Where the second step was sent: the email address or the phone number. */
export type SignInContact = { channel: "email" | "phone"; value: string }

export interface SignInProps {
  /**
   * The first step. Signs the user in or up — an account that doesn't exist yet is created.
   * Send the one-time code or magic link here; the card then shows the second step.
   * Throw an `Error` to show its message on the form.
   */
  onSubmit: (values: SignInValues) => Promise<void> | void
  /** Sends the code or link again. */
  onResend: (contact: SignInContact) => Promise<void> | void
  /** Starts the OAuth redirect for a provider. */
  onOAuth: (provider: OAuthProvider) => void
  /** The provider used last time on this device, marked "Last used". */
  lastUsedProvider?: OAuthProvider
  /** Starts SSO (e.g. ask for the work email domain, then redirect). */
  onSso: () => void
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
/**
 * One card for logging in and signing up. Validation here is only what the browser does
 * (`required`, `type`, `minLength`); validate again on the server.
 */
export function SignIn(props: SignInProps) {
  const [contact, setContact] = useState<SignInContact | null>(null)

  if (contact) {
    return (
      <Card>
        <CheckEmail
          email={contact.value}
          onResend={() => props.onResend(contact)}
          onBack={() => setContact(null)}
        />
      </Card>
    )
  }
  return (
    <Card>
      <Details {...props} onSent={setContact} />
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
  onSent,
  onOAuth,
  lastUsedProvider,
  onSso,
  logo,
  termsHref,
  privacyHref,
  helpHref,
  title = "Log in or sign up",
  notice,
}: SignInProps & {
  onSent: (contact: SignInContact) => void
}) {
  const id = useId()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (key: string) => String(data.get(key) ?? "").trim()
    const values: SignInValues = {
      name: text("name"),
      email: text("email"),
    }
    setError(null)
    setPending(true)
    try {
      await onSubmit(values)
      onSent({ channel: "email", value: values.email ?? "" })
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
        <div className={PROVIDERS.length > 2 ? "grid grid-cols-2 gap-3" : "grid gap-3"}>
          {PROVIDERS.map((provider) => (
            <Button
              key={provider}
              type="button"
              variant="outline"
              className="relative"
              onClick={() => onOAuth(provider)}
            >
              <ProviderIcon provider={provider} />
              {PROVIDERS.length > 2
                ? PROVIDER_LABELS[provider]
                : `Continue with ${PROVIDER_LABELS[provider]}`}
              {provider === lastUsedProvider && (
                <span className="bg-primary text-primary-foreground absolute -top-2 right-2 rounded-full px-1.5 text-[10px] leading-4 font-medium">
                  Last used
                </span>
              )}
            </Button>
          ))}
        </div>
        <Button type="button" variant="outline" onClick={onSso}>
          <Building2Icon />
          Continue with SSO
        </Button>
      </div>

      <div className="text-muted-foreground flex items-center gap-3 text-xs uppercase">
        <span className="bg-border h-px flex-1" />
        or
        <span className="bg-border h-px flex-1" />
      </div>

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

        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-email`}>Email</Label>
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

        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}

        <Button type="submit" className="mt-1" disabled={pending}>
          Continue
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

      <p className="text-muted-foreground text-center text-xs text-balance">
        By continuing, you agree to our{" "}
        <a href={termsHref} className={LINK}>
          Terms of Service
        </a>{" "}
        and{" "}
        <a href={privacyHref} className={LINK}>
          Privacy Policy
        </a>
        .
      </p>
    </form>
  )
}
