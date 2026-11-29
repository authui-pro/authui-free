"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"

import { CheckIcon, EyeOffIcon, EyeIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

import { errorOf } from "../shared/flow-errors"

import { FormAlert, FormHeader } from "./reset-steps"

// Copyright (c) 2026 AuthUI · shared file 5d0e1b73 · MIT License · https://authui.pro/license

/** Length limits of a new password. Keep `minLength` at or above your server's minimum. */
export interface PasswordRules {
  minLength?: number
  maxLength?: number
}

const LABELS = ["Too short", "Weak", "Fair", "Good", "Strong"] as const

/** Whether the password contains the address's name part (only for names of 4+ characters). */
function hasEmail(value: string, email: string) {
  const name = email.split("@")[0]?.toLowerCase() ?? ""
  return name.length >= 4 && value.toLowerCase().includes(name)
}

/**
 * A rough strength for the meter: length counts most, then mixing cases, digits and symbols.
 * Only a hint; for a real estimate use a library such as zxcvbn.
 */
function scoreOf(value: string, min: number): 0 | 1 | 2 | 3 | 4 {
  if (value.length < min) return 0
  const points = [
    value.length >= min + 4,
    /[a-z]/.test(value) && /[A-Z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z\d]/.test(value),
  ].filter(Boolean).length
  return Math.max(1, Math.min(points, 4)) as 1 | 2 | 3 | 4
}

/**
 * "Set a new password": the password (and, as asked, a show/hide button, its requirements ticked
 * as they are met, a strength meter and a second field to repeat it), then `onSubmit`. Checks
 * here are hints; the server checks again.
 */
export function NewPassword({
  logo,
  align,
  email,
  rules,
  reveal = false,
  requirements = false,
  strength = false,
  confirm = false,
  onSubmit,
}: {
  logo?: ReactNode
  align: "center" | "start"
  /** The account's address, when the page knows it: "For …" and the "not your email" rule. */
  email?: string
  rules?: PasswordRules
  reveal?: boolean
  requirements?: boolean
  strength?: boolean
  confirm?: boolean
  /** Saves it. Throw `FieldError("password", …)` for the field, any `Error` for the form. */
  onSubmit: (password: string) => Promise<void> | void
}) {
  const id = useId()
  const min = rules?.minLength ?? 12
  const max = rules?.maxLength ?? 128
  const [value, setValue] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const score = scoreOf(value, min)

  const checks = [
    { label: `At least ${String(min)} characters`, met: value.length >= min },
    { label: "A number", met: /\d/.test(value) },
    { label: "A symbol", met: /[^A-Za-z\d\s]/.test(value) },
    ...(email ? [{ label: "Not your email", met: value !== "" && !hasEmail(value, email) }] : []),
  ]

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const password = String(data.get("password") ?? "")
    const found: Record<string, string> = {}
    if (password.length < min) found.password = `Use at least ${String(min)} characters.`
    else if (password.length > max) found.password = `Use at most ${String(max)} characters.`
    else if (email && hasEmail(password, email))
      found.password = "Don't use your email address in your password."
    else if (confirm && String(data.get("confirm") ?? "") !== password)
      found.confirm = "The passwords don't match."
    setErrors(found)
    setFormError(null)
    const first = Object.keys(found)[0]
    if (first) {
      const field = form.elements.namedItem(first)
      if (field instanceof HTMLElement) field.focus()
      return
    }
    setPending(true)
    try {
      await onSubmit(password)
    } catch (caught) {
      const error = errorOf(caught, "We couldn't update your password. Try again.")
      if (error.field === "password") setErrors({ password: error.message })
      else setFormError(error.message)
    } finally {
      setPending(false)
    }
  }

  const describedBy = (field: string, extra?: string) =>
    [errors[field] && `${id}-${field}-error`, extra].filter(Boolean).join(" ") || undefined

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-6" noValidate>
      <FormHeader logo={logo} align={align} title="Set a new password">
        {email && (
          <>
            For <span className="text-foreground font-medium">{email}</span>.{" "}
          </>
        )}
        Use at least {min} characters.
      </FormHeader>
      {formError && <FormAlert>{formError}</FormAlert>}
      {/* Lets password managers save the new password under the right account. */}
      {email && (
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      )}
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor={`${id}-password`}>New password</Label>
          <PasswordInput
            id={`${id}-password`}
            name="password"
            reveal={reveal}
            maxLength={max}
            invalid={Boolean(errors.password)}
            describedBy={describedBy("password", requirements ? `${id}-rules` : undefined)}
            onValue={setValue}
          />
          {errors.password && (
            <p id={`${id}-password-error`} role="alert" className="text-destructive text-sm">
              {errors.password}
            </p>
          )}
          {strength && (
            <div className="grid gap-1.5">
              <div className="grid grid-cols-4 gap-1" aria-hidden="true">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={cn(
                      "h-1 rounded-full transition-colors",
                      score >= step
                        ? score <= 1
                          ? "bg-destructive"
                          : score === 2
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                        : "bg-muted",
                    )}
                  />
                ))}
              </div>
              {value && (
                <p className="text-muted-foreground text-xs" aria-live="polite">
                  Strength: <span className="text-foreground font-medium">{LABELS[score]}</span>
                </p>
              )}
            </div>
          )}
          {requirements && (
            <ul
              id={`${id}-rules`}
              aria-label="Password requirements"
              className="grid grid-cols-2 gap-x-3 gap-y-1"
            >
              {checks.map((check) => (
                <li
                  key={check.label}
                  className={cn(
                    "flex items-center gap-1.5 text-xs",
                    check.met ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
                  )}
                >
                  {check.met ? (
                    <CheckIcon className="size-3.5" />
                  ) : (
                    <span aria-hidden="true" className="grid size-3.5 place-items-center">
                      <span className="size-1 rounded-full bg-current" />
                    </span>
                  )}
                  {check.label}
                  <span className="sr-only">{check.met ? "(met)" : "(not met)"}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {confirm && (
          <div className="grid gap-2">
            <Label htmlFor={`${id}-confirm`}>Confirm password</Label>
            <PasswordInput
              id={`${id}-confirm`}
              name="confirm"
              reveal={reveal}
              maxLength={max}
              invalid={Boolean(errors.confirm)}
              describedBy={describedBy("confirm")}
            />
            {errors.confirm && (
              <p id={`${id}-confirm-error`} role="alert" className="text-destructive text-sm">
                {errors.confirm}
              </p>
            )}
          </div>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Updating…" : "Update password"}
        </Button>
      </div>
    </form>
  )
}

function PasswordInput({
  id,
  name,
  reveal,
  maxLength,
  invalid,
  describedBy,
  onValue,
}: {
  id: string
  name: string
  reveal: boolean
  maxLength: number
  invalid: boolean
  describedBy?: string
  onValue?: (value: string) => void
}) {
  const [shown, setShown] = useState(false)
  return (
    <div className="relative">
      <Input
        id={id}
        name={name}
        type={reveal && shown ? "text" : "password"}
        autoComplete="new-password"
        maxLength={maxLength}
        required
        className={reveal ? "pr-10" : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => onValue?.(event.target.value)}
      />
      {reveal && (
        <button
          type="button"
          onClick={() => setShown((now) => !now)}
          aria-label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-md outline-none focus-visible:ring-[3px]"
        >
          {shown ? (
            <EyeOffIcon className="size-4" />
          ) : (
            <EyeIcon className="size-4" />
          )}
        </button>
      )}
    </div>
  )
}
