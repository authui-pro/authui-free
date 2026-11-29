"use client"

import { useState, type ComponentProps } from "react"

import { EyeOffIcon, EyeIcon } from "lucide-react"
import { Input } from "@/components/ui/input"

// Copyright (c) 2026 AuthUI · sign-in 1.2.0 · MIT License · https://authui.pro/license

const LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"] as const

/**
 * A rough strength for the meter: length counts most, then mixing cases, digits and symbols.
 * Only a hint; for a real estimate use a library such as zxcvbn.
 */
function strength(password: string): 0 | 1 | 2 | 3 | 4 {
  const points = [
    password.length >= 12,
    password.length >= 16,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z\d]/.test(password),
  ].filter(Boolean).length
  return Math.min(points, 4) as 0 | 1 | 2 | 3 | 4
}

/** The password field: at least 12 characters, as current NIST guidance suggests. */
export function PasswordInput(props: Omit<ComponentProps<typeof Input>, "type">) {
  const [value, setValue] = useState("")
  const [shown, setShown] = useState(false)
  const score = strength(value)

  return (
    <div className="grid gap-2">
      <div className="relative">
        <Input
          {...props}
          type={shown ? "text" : "password"}
          className="pr-10"
          autoComplete="current-password"
          minLength={12}
          maxLength={128}
          required
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 grid w-10 place-items-center"
          aria-label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
          onClick={() => setShown((now) => !now)}
        >
          {shown ? (
            <EyeOffIcon className="size-4" />
          ) : (
            <EyeIcon className="size-4" />
          )}
        </button>
      </div>
      {value && (
        <div className="grid gap-1" aria-live="polite">
          <div className="grid grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={`h-1 rounded-full ${score >= step ? "bg-primary" : "bg-muted"}`}
              />
            ))}
          </div>
          <p className="text-muted-foreground text-xs">{LABELS[score]}</p>
        </div>
      )}
    </div>
  )
}
