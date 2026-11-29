"use client"

import { useState, type ComponentProps } from "react"

import { EyeOffIcon, EyeIcon, CheckIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 337cd467 · MIT License · https://authui.pro/license

/** At least 12 characters (current NIST guidance); the rest are hints shown while typing. */
export const PASSWORD_MIN = 12

const REQUIREMENTS = [
  { label: "12+ characters", met: (value: string) => value.length >= PASSWORD_MIN },
  { label: "A number", met: (value: string) => /\d/.test(value) },
  { label: "An uppercase letter", met: (value: string) => /[A-Z]/.test(value) },
  { label: "A symbol", met: (value: string) => /[^A-Za-z\d]/.test(value) },
] as const

const LABELS = ["Too short", "Weak", "Fair", "Good", "Strong"] as const

/**
 * A rough strength for the meter: length counts most, then mixing cases, digits and symbols.
 * Only a hint; for a real estimate use a library such as zxcvbn.
 */
function scoreOf(value: string): 0 | 1 | 2 | 3 | 4 {
  if (value.length < PASSWORD_MIN) return 0
  const points = [
    value.length >= 16,
    /[a-z]/.test(value) && /[A-Z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z\d]/.test(value),
  ].filter(Boolean).length
  return Math.max(1, Math.min(points, 4)) as 1 | 2 | 3 | 4
}

/**
 * The new password: a field with, as asked, a show/hide button, the list of requirements ticked
 * as they are met, and a strength meter. Uncontrolled; read it from the form by `name`.
 */
export function PasswordField({
  id,
  invalid,
  reveal = false,
  requirements = false,
  strength = false,
  ...props
}: Omit<ComponentProps<typeof Input>, "type"> & {
  id: string
  invalid?: boolean
  /** A button that shows the password as typed. */
  reveal?: boolean
  /** The requirements, ticked as they are met. */
  requirements?: boolean
  /** A four-step strength meter. */
  strength?: boolean
}) {
  const [value, setValue] = useState("")
  const [shown, setShown] = useState(false)
  const score = scoreOf(value)

  return (
    <div className="grid gap-2">
      <div className="relative">
        <Input
          {...props}
          id={id}
          type={reveal && shown ? "text" : "password"}
          className={reveal ? "pr-10" : undefined}
          autoComplete="new-password"
          minLength={PASSWORD_MIN}
          maxLength={128}
          aria-invalid={invalid || undefined}
          aria-describedby={requirements ? `${id}-requirements` : undefined}
          onChange={(event) => {
            setValue(event.target.value)
            props.onChange?.(event)
          }}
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
      {strength && (
        <div className="grid gap-1.5" aria-live="polite">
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
            <p className="text-muted-foreground text-xs">
              Strength: <span className="text-foreground font-medium">{LABELS[score]}</span>
            </p>
          )}
        </div>
      )}
      {requirements && (
        <ul
          id={`${id}-requirements`}
          aria-label="Password requirements"
          className="grid grid-cols-2 gap-x-3 gap-y-1"
        >
          {REQUIREMENTS.map((requirement) => {
            const met = requirement.met(value)
            return (
              <li
                key={requirement.label}
                className={cn(
                  "flex items-center gap-1.5 text-xs",
                  met ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
                )}
              >
                {met ? (
                  <CheckIcon className="size-3.5" />
                ) : (
                  <span aria-hidden="true" className="grid size-3.5 place-items-center">
                    <span className="size-1 rounded-full bg-current" />
                  </span>
                )}
                {requirement.label}
                <span className="sr-only">{met ? "(met)" : "(not met)"}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
