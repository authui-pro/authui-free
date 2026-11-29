"use client"

import { useId, useState } from "react"

import { LoaderCircleIcon, CheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SavedHint } from "../profile-kit/settings-card"
import { CardFooter, CardHeader, FormError, SettingsCard } from "../profile-kit/settings-card"
import { errorCode, errorMessage } from "../profile-kit/settings-error"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · username-change 1.0.0 · MIT License · https://authui.pro/license

export { SettingsError } from "../profile-kit/settings-error"

export interface UsernameChangeProps {
  /** The current username. */
  username: string
  /** The profile address before the name, e.g. "example.com/". */
  profileBase?: string
  /** Rules (defaults 3, 30 and letters, numbers and dashes). */
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  /**
   * Changes the username. Throw `{ code: "taken" | "invalid" | "cooldown" | "rate_limited" }`
   * (or `SettingsError`) to say why not.
   */
  onChange: (username: string) => Promise<void> | void
}

type Check = "idle" | "checking" | "available" | "taken"

/**
 * Change the username: the profile address before the field
 * .
 */
export function UsernameChange(props: UsernameChangeProps) {
  const id = useId()
  const min = props.minLength ?? 3
  const max = props.maxLength ?? 30
  const pattern = props.pattern ?? /^[a-z0-9-]+$/i
  const base = props.profileBase ?? "example.com/"
  const [current, setCurrent] = useState(props.username)
  const [value, setValue] = useState(props.username)
  /** The last answer about a name: from the availability check or from the server. */
  const [result, setResult] = useState<{ name: string; free: boolean } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)
  const name = value.trim()
  const rule =
    name.length < min || name.length > max || !pattern.test(name)
      ? `Use ${String(min)}–${String(max)} characters: letters, numbers and dashes.`
      : null
  const changed = name.toLowerCase() !== current.toLowerCase()
  const known = result?.name === name ? result : null
  const check = (changed && known && !known.free ? "taken" : "idle") as Check

  const fieldError =
    error ?? (value !== current && rule ? rule : check === "taken" ? `${name} is taken.` : null)
  const blocked = !changed || Boolean(rule) || check === "taken" || check === "checking" || pending

  async function change() {
    setPending(true)
    setNotice(null)
    setError(null)
    try {
      await props.onChange(name)
      const from = current
      setCurrent(name)
      setValue(name)
      setSaved(from !== name)
    } catch (caught) {
      const code = errorCode(caught)
      if (code === "taken" || code === "invalid") {
        setError(
          code === "taken" ? `${name} was just taken. Try another one.` : errorMessage(caught),
        )
        if (code === "taken") setResult({ name, free: false })
      } else setNotice(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  const prefixText = base
  const prefix = (
    <span className="text-muted-foreground bg-muted flex flex-none items-center rounded-l-lg border border-r-0 px-2.5 text-sm">
      {prefixText}
    </span>
  )

  const footerNote = "You can change it at any time."
  return (
    <SettingsCard labelledBy={`${id}-title`} className="max-w-xl">
      <CardHeader
        id={`${id}-title`}
        title="Username"
        description="Your unique handle. It appears in your profile URL and in @mentions."
        className="pb-4"
      />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (blocked) return
          void change()
        }}
      >
        <div className="grid gap-3 px-6 pb-6">
          {notice && <FormError>{notice}</FormError>}
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor={`${id}-name`}>Username</Label>
            {saved && !changed && <SavedHint />}
          </div>
          <div className="relative flex">
            {prefix}
            <Input
              id={`${id}-name`}
              value={value}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              disabled={pending}
              aria-invalid={fieldError ? true : undefined}
              aria-describedby={`${id}-status ${id}-rules`}
              className="rounded-l-none pr-9"
              onChange={(event) => {
                setValue(event.target.value.replace(/\s/g, ""))
                setError(null)
                setSaved(false)
              }}
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
              {check === "checking" ? (
                <LoaderCircleIcon className="text-muted-foreground size-4 animate-spin" />
              ) : check === "available" && !fieldError ? (
                <CheckIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
              ) : null}
            </span>
          </div>
          <p
            id={`${id}-status`}
            aria-live="polite"
            className={cn(
              "flex min-h-4 items-center gap-1.5 text-xs",
              fieldError ? "text-destructive" : "text-emerald-600 dark:text-emerald-400",
            )}
          >
            {fieldError ?? (check === "available" ? `${name} is available` : null)}
          </p>
          <p id={`${id}-rules`} className="text-muted-foreground text-xs">
            {min}–{max} characters. Letters, numbers and dashes.
          </p>
        </div>
        <CardFooter status={footerNote}>
          <Button type="submit" disabled={blocked}>
            {pending ? "Saving…" : "Change username"}
          </Button>
        </CardFooter>
      </form>
    </SettingsCard>
  )
}
