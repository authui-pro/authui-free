"use client"

import { useEffect, useState, type ReactNode } from "react"

import { Loader2Icon, EyeIcon, EyeOffIcon, LockIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import { CopyButton } from "./copy"

// Copyright (c) 2026 AuthUI · shared file 380148f2 · MIT License · https://authui.pro/license

/** The line under a stored secret whose Reveal and Copy go through step-up. */
export const STEP_UP_NOTE = "Reveal and Copy ask you to confirm it's you."

/**
 * A secret in a read-only field.
 * - Full `value` (the reveal-once moment, or right after step-up): shown whole, wrapping by
 *   default, with Copy.
 * - Stored secret (`prefix` + `last4`, e.g. "whsec_" + "Jq8w"): masked. With `reveal` (your
 *   step-up: confirm it's you, then return the value; null = cancelled) the eye button shows it
 *   for `hideAfter` seconds and Copy copies it, both through `reveal`. API keys have no reveal:
 *   pass no `reveal` and use `KeyPrefix` instead where only the prefix matters.
 */
export function SecretField({
  value,
  prefix = "",
  last4 = "",
  reveal,
  hideAfter = 60,
  wrap = true,
  copy = true,
  stack = false,
  note,
  label,
  className,
}: {
  value?: string
  prefix?: string
  last4?: string
  reveal?: () => Promise<string | null | undefined>
  /** Seconds a revealed secret stays visible (0 = until Hide). */
  hideAfter?: number
  /** Wrap a shown value onto more lines (never cut a key you show once). */
  wrap?: boolean
  copy?: boolean
  /** Copy under the field on the right (long keys in narrow dialogs). */
  stack?: boolean
  /** A line under the field; e.g. `STEP_UP_NOTE`. */
  note?: ReactNode
  /** Accessible name: "Signing secret", "API key". */
  label: string
  className?: string
}) {
  const [revealed, setRevealed] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const shown = value ?? revealed

  useEffect(() => {
    if (revealed === null || hideAfter <= 0) return
    const timer = setTimeout(() => setRevealed(null), hideAfter * 1000)
    return () => clearTimeout(timer)
  }, [revealed, hideAfter])

  async function toggle() {
    if (revealed !== null) {
      setRevealed(null)
      return
    }
    if (!reveal) return
    setPending(true)
    try {
      const secret = await reveal()
      if (secret) setRevealed(secret)
    } finally {
      setPending(false)
    }
  }

  const copyValue = shown ?? reveal
  return (
    <div className={cn("grid min-w-0 gap-2", className)}>
      <div className={cn("flex min-w-0 gap-2", stack ? "flex-col" : "items-start")}>
        <div
          role="group"
          aria-label={label}
          className={cn(
            "border-input bg-muted/50 flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-md border py-1 pr-1 pl-3 font-mono text-[13px] shadow-xs",
            stack && "w-full",
          )}
        >
          <span
            className={cn(
              "min-w-0 flex-1 py-0.5",
              shown !== null && shown !== undefined && wrap
                ? "leading-[1.55] break-all"
                : "truncate",
            )}
          >
            {shown ?? (
              <>
                {prefix}
                <span aria-hidden="true" className="text-muted-foreground tracking-[0.12em]">
                  ••••••••••••
                </span>
                <span className="sr-only"> (hidden) </span>
                {last4}
              </>
            )}
          </span>
          {reveal && value === undefined && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={revealed === null ? `Reveal ${label}` : `Hide ${label}`}
              disabled={pending}
              onClick={() => void toggle()}
              className="text-muted-foreground hover:text-foreground flex-none self-center"
            >
              {pending ? (
                <Loader2Icon className="animate-spin" />
              ) : revealed === null ? (
                <EyeIcon />
              ) : (
                <EyeOffIcon />
              )}
            </Button>
          )}
        </div>
        {copy && copyValue && (
          <CopyButton
            value={copyValue}
            variant="label"
            locked={typeof copyValue !== "string"}
            label="Copy"
            className={cn("h-9", stack && "self-end")}
          />
        )}
      </div>
      {note && (
        <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <LockIcon className="size-3.5 flex-none" />
          {note}
        </p>
      )}
    </div>
  )
}

/**
 * A secret in groups for reading aloud or comparing: the prefix muted, the rest in chips of
 * `size` characters ("sk_test_ 51Hx9Q2e ZvKYlo2C …").
 */
export function SecretGroups({
  value,
  prefix = "",
  size = 8,
  label,
  className,
}: {
  value: string
  prefix?: string
  size?: number
  label?: string
  className?: string
}) {
  const body = prefix && value.startsWith(prefix) ? value.slice(prefix.length) : value
  const groups: string[] = []
  for (let i = 0; i < body.length; i += size) groups.push(body.slice(i, i + size))
  return (
    <p
      aria-label={label ?? value}
      className={cn("flex flex-wrap justify-center gap-2 font-mono text-[13.5px]", className)}
    >
      {prefix && value.startsWith(prefix) && (
        <span aria-hidden="true" className="text-muted-foreground px-0.5 py-1">
          {prefix}
        </span>
      )}
      {groups.map((group, index) => (
        <span key={index} aria-hidden="true" className="bg-muted/50 rounded-md border px-2 py-1">
          {group}
        </span>
      ))}
    </p>
  )
}
