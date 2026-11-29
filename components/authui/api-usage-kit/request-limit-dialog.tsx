"use client"

import { useId, useState, type FormEvent } from "react"

import { CircleCheckIcon, ArrowRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

import { cn } from "@/lib/utils"

import { ErrorText } from "../api-kit/error-text"
import { formatCount } from "../api-kit/format"
import { KeyPicker } from "../api-kit/key-picker"
import { KeyPrefix } from "../api-kit/status-badge"
import { useApiAction, type ApiResult } from "../api-kit/use-api-action"
import {
  WINDOW_LABEL,
  type LimitKey,
  type LimitRequest,
  type LimitWindow,
} from "./rate-limit-parts"

// Copyright (c) 2026 AuthUI · shared file 48d792c5 · MIT License · https://authui.pro/license

function digits(value: string): number | null {
  const clean = value.replace(/\D/g, "")
  return clean ? Number(clean) : null
}

/**
 * "Request a higher limit": the key, a new value per window (current → new) and what it's for,
 * sent to `onSubmit` (your backend: a ticket, an email to sales). Controlled with `open` +
 * `onOpenChange`; the form starts fresh each time it opens, prefilled from `defaultLimits` /
 * `defaultReason`. Ends on "Request sent".
 */
export function RequestLimitDialog({
  open,
  onOpenChange,
  keys,
  keyId,
  onSubmit,
  defaultLimits,
  defaultReason = "",
  replyNote = "We reply within 1 business day.",
  locale = "en-US",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  keys: readonly LimitKey[]
  /** The key the dialog opens on (default the first). */
  keyId?: string
  onSubmit: (request: LimitRequest) => ApiResult
  defaultLimits?: Partial<Record<LimitWindow, number>>
  defaultReason?: string
  replyNote?: string
  locale?: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <RequestLimitForm
          keys={keys}
          keyId={keyId}
          onSubmit={onSubmit}
          defaultLimits={defaultLimits}
          defaultReason={defaultReason}
          replyNote={replyNote}
          locale={locale}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function RequestLimitForm({
  keys,
  keyId,
  onSubmit,
  defaultLimits,
  defaultReason,
  replyNote,
  locale,
  onClose,
}: {
  keys: readonly LimitKey[]
  keyId?: string
  onSubmit: (request: LimitRequest) => ApiResult
  defaultLimits?: Partial<Record<LimitWindow, number>>
  defaultReason: string
  replyNote: string
  locale: string
  onClose: () => void
}) {
  const id = useId()
  const [chosen, setChosen] = useState(keyId ?? keys[0]?.id ?? "")
  const key = keys.find((k) => k.id === chosen) ?? keys[0]
  const [values, setValues] = useState<Partial<Record<LimitWindow, string>>>(() =>
    Object.fromEntries(
      Object.entries(defaultLimits ?? {}).map(([window, value]) => [
        window,
        formatCount(value, locale),
      ]),
    ),
  )
  const [reason, setReason] = useState(defaultReason)
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({})
  const { pending, error: failure, setError: setFailure, run } = useApiAction()
  const [sent, setSent] = useState(false)

  if (sent && key)
    return (
      <>
        <DialogHeader>
          <span className="mb-1 grid size-10 place-items-center rounded-full bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
            <CircleCheckIcon className="size-5" />
          </span>
          <DialogTitle>Request sent</DialogTitle>
          <DialogDescription>
            We&apos;ll review the new limits for {key.name}. {replyNote}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" onClick={onClose}>
            Done
          </Button>
        </DialogFooter>
      </>
    )

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!key || pending) return
    const next: Partial<Record<string, string>> = {}
    const limits: Partial<Record<LimitWindow, number>> = {}
    for (const window of key.windows) {
      const value = digits(values[window.window] ?? "")
      if (value === null) continue
      if (value <= window.limit)
        next[window.window] = `Ask for more than ${formatCount(window.limit, locale)}.`
      else limits[window.window] = value
    }
    if (Object.keys(limits).length === 0 && Object.keys(next).length === 0)
      next.limits = "Enter at least one new limit."
    if (reason.trim().length < 3) next.reason = "Tell us what you need it for."
    setErrors(next)
    setFailure(null)
    if (Object.keys(next).length > 0) return
    if (await run(() => onSubmit({ keyId: key.id, limits, reason: reason.trim() }))) setSent(true)
  }

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="grid gap-6">
      <DialogHeader>
        <DialogTitle>Request a higher limit</DialogTitle>
        <DialogDescription>Tell us what you need. Limits apply per key.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-key`}>Key</Label>
        {keys.length > 1 ? (
          <KeyPicker
            id={`${id}-key`}
            keys={keys}
            value={key?.id ?? null}
            onValueChange={(next) => {
              setChosen(next)
              setErrors({})
            }}
            className="w-full"
          />
        ) : (
          key && (
            <span id={`${id}-key`} className="flex h-9 items-center gap-2 text-sm">
              {key.name}
              <KeyPrefix prefix={key.prefix} last4={key.last4} />
            </span>
          )
        )}
      </div>
      <fieldset className="grid gap-3">
        <legend className="mb-2 text-sm font-medium">New limits</legend>
        {key?.windows.map((window) => {
          const field = `${id}-${window.window}`
          const error = errors[window.window]
          return (
            <div key={window.window} className="grid gap-1.5">
              <div className="grid grid-cols-[1fr_auto_16px_7rem] items-center gap-3">
                <Label htmlFor={field}>{WINDOW_LABEL[window.window]}</Label>
                <span className="text-muted-foreground text-right text-[13px] tabular-nums">
                  {formatCount(window.limit, locale)}
                </span>
                <ArrowRightIcon className="text-muted-foreground size-3.5" />
                <Input
                  id={field}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={formatCount(window.limit * 3, locale)}
                  value={values[window.window] ?? ""}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${field}-error` : undefined}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, [window.window]: event.target.value }))
                  }
                  onBlur={(event) => {
                    const value = digits(event.target.value)
                    if (value !== null)
                      setValues((current) => ({
                        ...current,
                        [window.window]: formatCount(value, locale),
                      }))
                  }}
                  className="h-9 tabular-nums"
                />
              </div>
              {error && (
                <p id={`${field}-error`} className="text-destructive text-right text-[13px]">
                  {error}
                </p>
              )}
            </div>
          )
        })}
        {errors.limits && <p className="text-destructive text-[13px]">{errors.limits}</p>}
      </fieldset>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-reason`}>What do you need it for?</Label>
        <Textarea
          id={`${id}-reason`}
          rows={3}
          value={reason}
          placeholder="Nightly sync, a launch, a migration…"
          aria-invalid={errors.reason ? true : undefined}
          aria-describedby={`${id}-reason-hint`}
          onChange={(event) => setReason(event.target.value)}
          className="min-h-16"
        />
        <p
          id={`${id}-reason-hint`}
          className={cn(
            "text-[13px]",
            errors.reason ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {errors.reason ?? replyNote}
        </p>
      </div>
      <ErrorText error={failure} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send request"}
        </Button>
      </DialogFooter>
    </form>
  )
}
