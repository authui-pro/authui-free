"use client"

import { useId, useState, type ReactNode } from "react"

import { ChevronRightIcon, KeyRoundIcon, SmartphoneIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { AccountLockedGlassArt } from "../illustrations/account-locked-glass-art"
import { AuthenticatorCodeGlassArt } from "../illustrations/authenticator-code-glass-art"
import { BackupCodeGlassArt } from "../illustrations/backup-code-glass-art"
import { SignInTimedOutGlassArt } from "../illustrations/sign-in-timed-out-glass-art"
import { AuthCard, StepHeader } from "../shared/auth-step"
import { CodeInput } from "../shared/code-input"
import { CodeError, codeMessage } from "../shared/flow-errors"

// Copyright (c) 2026 AuthUI · two-factor 1.0.0 · MIT License · https://authui.pro/license
/** A way to confirm it's you: an authenticator app, a one-time code sent to you, a backup code. */
export type TwoFactorMethod = "totp" | "otp" | "backup"

/**
 * Throw from `onVerify` (or `onSendOtp`) when the sign-in can't go on here: "expired" (the
 * two-factor step timed out) and "too-many" (too many wrong codes) send the person back to sign
 * in; "locked" says the account is locked for a while (`retryAt` from your server, if it says).
 */
export class TwoFactorError extends Error {
  readonly retryAt?: Date
  constructor(
    readonly reason: "expired" | "too-many" | "locked",
    options: { retryAt?: Date; message?: string } = {},
  ) {
    super(
      options.message ??
        (reason === "locked"
          ? "Account temporarily locked."
          : reason === "too-many"
            ? "Too many tries."
            : "This sign-in timed out."),
    )
    this.name = "TwoFactorError"
    this.retryAt = options.retryAt
  }
}

export interface TwoFactorProps {
  /**
   * The methods the person has turned on (better-auth: `twoFactorMethods` from the sign-in
   * response). A backup code is offered only beside the authenticator app. Default: all.
   */
  available?: readonly ("totp" | "otp")[]
  /**
   * Checks a code. Resolve when it's right (then navigate on); throw a `CodeError` for a wrong
   * code (with `attemptsLeft` if your server says), a `TwoFactorError` to end the step, any other
   * `Error` to show its message.
   */
  onVerify: (
    method: TwoFactorMethod,
    code: string,
    options: { trustDevice: boolean },
  ) => Promise<void> | void
  /** Back to the start of sign-in, from the timed-out and locked screens. */
  onRestart: () => void
  /** Who is signing in (from the first step): "you@example.com · Not you?". */
  account?: { email: string; name?: string; image?: string }
  /** "Not you?": drops this half-finished sign-in. */
  onSignOut?: () => void
  /** How long a trusted device skips this step, in seconds (better-auth: 30 days). */
  trustDeviceMaxAge?: number
  /** Digits in a one-time code. */
  codeLength?: number
}

type Step =
  | { at: "code"; method: TwoFactorMethod }
  | { at: "choose"; from: TwoFactorMethod }
  | { at: "stop"; reason: "expired" | "too-many" }
  | { at: "locked"; minutes?: number }

const ORDER: readonly TwoFactorMethod[] = [
  "totp",
  "backup",
]

const WRONG_TOTP = "That code didn't work. Check the time on your phone and try again."

/**
 * The second step of sign-in: a code from an authenticator app, a one-time code sent to the
 * person or a backup code, whichever they have. Checking and a wrong code are states of the code
 * step; a timed-out or locked sign-in ends on its own screen.
 *
 * With better-auth (`twoFactor` plugin): `onVerify` calls `authClient.twoFactor.verifyTotp`,
 * `verifyOtp` or `verifyBackupCode` with `{ code, trustDevice }`; `onSendOtp` calls
 * `authClient.twoFactor.sendOtp()`. Map `INVALID_CODE` / `INVALID_BACKUP_CODE` to `CodeError`,
 * `TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE` to `TwoFactorError("too-many")` and an expired two-factor
 * cookie to `TwoFactorError("expired")`.
 */
export function TwoFactor({ available, onVerify, onRestart, ...props }: TwoFactorProps) {
  const offered = ORDER.filter((method) =>
    !available
      ? true
      : method === "backup"
        ? available.includes("totp")
        : available.includes(method),
  )
  const methods = offered.length > 0 ? offered : ORDER
  const first = methods[0] ?? "totp"
  const [step, setStep] = useState<Step>({ at: "code", method: first })
  const trustId = useId()
  const [trust, setTrust] = useState(false)

  /** Shows the screen for an error that ends the step; false for any other error. */
  function stop(caught: unknown) {
    if (caught instanceof TwoFactorError) {
      if (caught.reason === "locked") {
        const ms = caught.retryAt ? caught.retryAt.getTime() - Date.now() : undefined
        setStep({
          at: "locked",
          minutes: ms === undefined ? undefined : Math.max(1, Math.ceil(ms / 60_000)),
        })
      } else setStep({ at: "stop", reason: caught.reason })
      return true
    }
    if (caught instanceof CodeError && caught.reason === "too-many") {
      setStep({ at: "stop", reason: "too-many" })
      return true
    }
    return false
  }

  if (step.at === "stop" || step.at === "locked")
    return (
      <Frame>
        <div className="grid gap-5 text-center">
          <StepHeader
            art={step.at === "locked" ? <AccountLockedGlassArt /> : <SignInTimedOutGlassArt />}
            title={
              step.at === "locked"
                ? "Account temporarily locked"
                : step.reason === "expired"
                  ? "This sign-in timed out"
                  : "Too many tries"
            }
          >
            {step.at === "stop"
              ? "For your security, sign in again to get a new code."
              : step.minutes === undefined
                ? "Too many wrong codes. Try again later."
                : `Too many wrong codes. Try again in about ${String(step.minutes)} ${step.minutes === 1 ? "minute" : "minutes"}.`}
          </StepHeader>
          <Button type="button" onClick={onRestart}>
            Back to sign in
          </Button>
        </div>
      </Frame>
    )

  if (step.at === "choose")
    return (
      <Frame>
        <MethodList
          methods={methods}
          onPick={(method) => setStep({ at: "code", method })}
          onBack={() => setStep({ at: "code", method: step.from })}
        />
      </Frame>
    )

  const method = step.method
  return (
    <Frame>
      <CodeStep
        key={method}
        method={method}
        length={props.codeLength ?? 6}
        onVerify={(code) =>
          onVerify(method, code, {
            trustDevice: trust,
          })
        }
        stop={stop}
        onOtherWay={methods.length > 1 ? () => setStep({ at: "choose", from: method }) : undefined}
      >
        <div className="flex items-start justify-center gap-2.5">
          <Checkbox
            id={trustId}
            checked={trust}
            onCheckedChange={(checked) => setTrust(checked === true)}
          />
          <Label htmlFor={trustId} className="font-normal">
            {props.trustDeviceMaxAge
              ? `Trust this device for ${String(Math.max(1, Math.round(props.trustDeviceMaxAge / 86_400)))} days`
              : "Trust this device"}
          </Label>
        </div>
      </CodeStep>
      {props.account && (
        <p className="text-muted-foreground text-center text-sm">
          {props.account.email}
          {props.onSignOut && (
            <>
              {" · "}
              <button
                type="button"
                onClick={props.onSignOut}
                className="text-foreground font-medium underline underline-offset-4"
              >
                Not you?
              </button>
            </>
          )}
        </p>
      )}
    </Frame>
  )
}

function Frame({ children }: { children: ReactNode }) {
  return <AuthCard className="grid gap-6">{children}</AuthCard>
}

/** The code step of one method: its picture, the boxes (or the backup code field), the buttons. */
function CodeStep({
  method,
  length,
  onVerify,
  stop,
  onOtherWay,
  children,
}: {
  method: TwoFactorMethod
  length: number
  onVerify: (code: string) => Promise<void> | void
  stop: (caught: unknown) => boolean
  onOtherWay?: () => void
  children?: ReactNode
}) {
  const id = useId()
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  // A new key remounts the boxes, which clears and refocuses them.
  const [attempt, setAttempt] = useState(0)
  const boxes = method !== "backup"
  const ready = boxes ? code.length === length : code.trim().length > 0

  async function verify(value: string) {
    setError(null)
    setPending(true)
    try {
      await onVerify(boxes ? value : value.trim())
    } catch (caught) {
      if (stop(caught)) return
      setError(
        caught instanceof CodeError
          ? codeMessage(
              method === "totp" && caught.reason === "invalid"
                ? new CodeError("invalid", {
                    attemptsLeft: caught.attemptsLeft,
                    message: WRONG_TOTP,
                  })
                : caught,
            )
          : caught instanceof Error
            ? caught.message
            : "That code didn't work. Check it and try again.",
      )
      setCode("")
      setAttempt((n) => n + 1)
    } finally {
      setPending(false)
    }
  }

  const errorId = `${id}-error`
  const subtitle: Record<TwoFactorMethod, ReactNode> = {
    totp: `Enter the ${String(length)}-digit code from your authenticator app.`,
    otp: null,
    backup: "Each backup code works once.",
  }
  return (
    <form
      className="grid gap-5 text-center"
      onSubmit={(event) => {
        event.preventDefault()
        if (ready && !pending) void verify(code)
      }}
    >
      <StepHeader
        art={<Picture method={method} />}
        title={method === "backup" ? "Enter a backup code" : "Enter the code"}
      >
        {subtitle[method]}
      </StepHeader>
      <div className="grid justify-items-center gap-2">
        {!boxes && (
          <>
            <Label htmlFor={`${id}-backup`} className="sr-only">
              Backup code
            </Label>
            <Input
              key={attempt}
              id={`${id}-backup`}
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Ab3dE-9fGh1"
              maxLength={11}
              autoComplete="one-time-code"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoFocus
              disabled={pending}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              className="text-center font-mono"
            />
          </>
        )}
        {boxes && (
          <CodeInput
            key={attempt}
            value={code}
            onChange={setCode}
            onComplete={(value) => void verify(value)}
            length={length}
            disabled={pending}
            invalid={error !== null}
            label={`${String(length)}-digit code`}
          />
        )}
        {error && (
          <p id={errorId} role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </div>
      {children}
      <div className="grid gap-2">
        <Button type="submit" disabled={pending || !ready}>
          {pending ? "Checking…" : "Verify"}
        </Button>
        {onOtherWay && (
          <Button type="button" variant="ghost" onClick={onOtherWay}>
            Try another way
          </Button>
        )}
      </div>
    </form>
  )
}

/** The step's picture (or an icon in a circle when illustrations are off). */
function Picture({ method }: { method: TwoFactorMethod }) {
  const art: Partial<Record<TwoFactorMethod, ReactNode>> = {
    totp: <AuthenticatorCodeGlassArt />,
    backup: <BackupCodeGlassArt />,
  }
  return art[method]
}

/** "Try another way": every method the person can use, one row each. */
function MethodList({
  methods,
  onPick,
  onBack,
}: {
  methods: readonly TwoFactorMethod[]
  onPick: (method: TwoFactorMethod) => void
  onBack: () => void
}) {
  const rows: Partial<Record<TwoFactorMethod, { label: string; detail: string }>> = {
    totp: { label: "Authenticator app", detail: "A code from your app" },
    backup: { label: "Backup code", detail: "One of the codes you saved" },
  }
  return (
    <div className="grid gap-5 text-center">
      <StepHeader title="Try another way">Choose how to confirm it&apos;s you.</StepHeader>
      <ul className="grid gap-2 text-left">
        {methods.map((method) => (
          <li key={method}>
            <button
              type="button"
              onClick={() => onPick(method)}
              className="hover:bg-accent focus-visible:ring-ring/50 flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-left text-sm outline-none focus-visible:ring-[3px]"
            >
              <MethodIcon method={method} />
              <span className="grid flex-1 gap-0.5">
                <span className="font-medium">{rows[method]?.label}</span>
                <span className="text-muted-foreground">{rows[method]?.detail}</span>
              </span>
              <ChevronRightIcon className="text-muted-foreground size-4 flex-none" />
            </button>
          </li>
        ))}
      </ul>
      <Button type="button" variant="ghost" onClick={onBack}>
        Back
      </Button>
    </div>
  )
}

function MethodIcon({ method }: { method: TwoFactorMethod }) {
  const className = "text-muted-foreground size-4 flex-none"
  if (method === "backup")
    return (
      <KeyRoundIcon className={className} />
    )
  return (
    <SmartphoneIcon className={className} />
  )
}
