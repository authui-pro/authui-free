"use client"

import { useId, useState } from "react"

import { InfoIcon, Loader2Icon, RefreshCwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import { cn } from "@/lib/utils"

import { apiErrorMessage, isApiError } from "../api-kit/api-error"
import { formatDay, formatTime } from "../api-kit/format"
import { Note } from "../api-kit/note"
import { InlineCode } from "../api-kit/status-badge"
import type { ApiKey, CreatedApiKey } from "../api-kit/types"
import { useApiAction, type ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"

// Copyright (c) 2026 AuthUI · shared file 178e2653 · MIT License · https://authui.pro/license

/** How long the old key keeps working after a roll, in seconds, and how each reads. */
export const ROLL_GRACE: readonly { seconds: number; label: string }[] = [
  { seconds: 0, label: "Now" },
  { seconds: 3600, label: "In 1 hour" },
  { seconds: 86400, label: "In 24 hours" },
  { seconds: 604800, label: "In 7 days" },
]

/**
 * "Roll “Production server”?": a new key now, the old one stops after the time picked (Now, 1 h,
 * 24 h, 7 days). `onRoll` makes the new key; hand it to `RevealKeyDialog` in `onRolled`.
 * Controlled with `open` + `onOpenChange`.
 */
export function RollKeyDialog({
  apiKey,
  open,
  onOpenChange,
  onRoll,
  onRolled,
  now,
  defaultGrace = 86400,
  locale = "en-US",
  timeZone = "UTC",
}: {
  /** The key being rolled. */
  apiKey: ApiKey | null
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Makes the new key; the old one stops `graceSeconds` from now. */
  onRoll: (key: ApiKey, graceSeconds: number) => ApiResult<CreatedApiKey>
  onRolled: (key: CreatedApiKey) => void
  /** Unix seconds (default: the clock); the "Until …" times count from it. */
  now?: number
  defaultGrace?: number
  locale?: string
  timeZone?: string
}) {
  const id = useId()
  const [grace, setGrace] = useState(String(defaultGrace))
  const { pending, error, setError, run } = useApiAction()
  const start = useNow(now)

  const until = (seconds: number) => {
    if (seconds === 0) return "Right away"
    const at = start + seconds
    const time = formatTime(at, { locale, timeZone, seconds: false })
    const sameDay = formatDay(at, { locale, timeZone }) === formatDay(start, { locale, timeZone })
    return `Until ${sameDay ? time : `${formatDay(at, { locale, timeZone })}, ${time}`}`
  }

  function roll() {
    if (!apiKey) return
    void run(async () => {
      const result = await onRoll(apiKey, Number(grace))
      if (isApiError(result)) return result
      onOpenChange(false)
      onRolled(result)
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        if (!next) setError(null)
        onOpenChange(next)
      }}
    >
      <DialogContent className="gap-4 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Roll “{apiKey?.name}”?</DialogTitle>
          <DialogDescription>
            You&apos;ll get a new key now. The old one keeps working until the time you pick, then
            gets <InlineCode>401</InlineCode>. Times are in {timeZone}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label id={`${id}-label`}>Old key stops working</Label>
          <RadioGroup
            value={grace}
            onValueChange={setGrace}
            aria-labelledby={`${id}-label`}
            className="grid gap-2 sm:grid-cols-2"
          >
            {ROLL_GRACE.map((option) => {
              const value = String(option.seconds)
              return (
                <Label
                  key={value}
                  htmlFor={`${id}-${value}`}
                  className={cn(
                    "flex min-h-16 cursor-pointer items-start gap-2 rounded-lg border p-3 font-normal",
                    grace === value && "border-primary ring-primary ring-1",
                  )}
                >
                  <RadioGroupItem id={`${id}-${value}`} value={value} className="mt-0.5" />
                  <span className="grid gap-0.5">
                    <span className="text-sm font-medium">{option.label}</span>
                    <span className="text-muted-foreground text-[13px] tabular-nums">
                      {until(option.seconds)}
                    </span>
                  </span>
                </Label>
              )
            })}
          </RadioGroup>
        </div>
        {error ? (
          <Note tone="bad" colored role="alert">
            {apiErrorMessage(error)}
          </Note>
        ) : (
          <p className="text-muted-foreground flex items-center gap-2 rounded-lg border p-3 text-[13px]">
            <InfoIcon className="size-4 flex-none" />
            {grace === "0"
              ? "Requests with the old key fail at once."
              : "Deploy the new key before then."}
          </p>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button onClick={roll} disabled={pending || !apiKey}>
            {pending ? (
              <Loader2Icon className="animate-spin" />
            ) : (
              <RefreshCwIcon />
            )}
            Roll key
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
