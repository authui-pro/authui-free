"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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

import { TimeZoneMismatchArt } from "../illustrations/time-zone-mismatch-art"

import { shiftText } from "./region-format"

// Copyright (c) 2026 AuthUI · language-region 1.0.0 · MIT License · https://authui.pro/license

/** What the person chose in the dialog. */
export interface TimeZoneChoice {
  /** The zone to keep on the account (the device's or the account's own). */
  timeZone: string
  /** Follow this device's zone from now on (turns automatic time zone on). */
  alwaysFollowDevice: boolean
}

export interface TimeZoneMismatchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The account's zone, e.g. "Europe/Berlin". */
  accountTimeZone: string
  /** This device's zone, e.g. "America/New_York". */
  deviceTimeZone: string
  /** Saves the choice (your backend). Return `{ error }` to keep the dialog open with a message. */
  onChoose: (
    choice: TimeZoneChoice,
  ) => Promise<{ error?: string } | void> | { error?: string } | void
  /** "Not now": closes without a change (remember it, so the dialog doesn't come back at once). */
  onDismiss?: () => void
  /** The moment the clocks show (default: now). */
  now?: Date
}

function clock(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date)
}

/**
 * Asks once when this device's time zone differs from the account's: use the device's zone or
 * keep the account's, optionally following the device from now on. Reminders and emails follow
 * the account, so the choice matters.
 */
export function TimeZoneMismatchDialog({
  open,
  onOpenChange,
  accountTimeZone,
  deviceTimeZone,
  onChoose,
  onDismiss,
  now,
}: TimeZoneMismatchDialogProps) {
  const id = useId()
  const [pick, setPick] = useState<"device" | "account">("device")
  const [follow, setFollow] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const date = now ?? new Date()

  async function submit() {
    setPending(true)
    setError(null)
    try {
      const result = await onChoose({
        timeZone: pick === "device" ? deviceTimeZone : accountTimeZone,
        alwaysFollowDevice: follow,
      })
      if (result?.error) setError(result.error)
      else onOpenChange(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Couldn't save. Try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent showCloseButton={false} className="gap-5 sm:max-w-md">
        <TimeZoneMismatchArt className="-mx-6 -mt-2 justify-self-center" />
        <DialogHeader>
          <DialogTitle>Update your time zone?</DialogTitle>
          <DialogDescription>
            This device is in <span className="text-foreground font-medium">{deviceTimeZone}</span>,
            but your account uses{" "}
            <span className="text-foreground font-medium">{accountTimeZone}</span>. Reminders and
            emails follow your account.
          </DialogDescription>
        </DialogHeader>
        <RadioGroup
          value={pick}
          onValueChange={(value) => setPick(value === "account" ? "account" : "device")}
          aria-label="Time zone"
          className="gap-2"
        >
          {(
            [
              {
                value: "device",
                title: `Use ${deviceTimeZone}`,
                note: `${shiftText(accountTimeZone, deviceTimeZone, date)} · ${clock(date, deviceTimeZone)} now`,
              },
              {
                value: "account",
                title: `Keep ${accountTimeZone}`,
                note: `Nothing changes · ${clock(date, accountTimeZone)} now`,
              },
            ] as const
          ).map((option) => (
            <label
              key={option.value}
              htmlFor={`${id}-${option.value}`}
              className="has-data-checked:border-primary has-data-checked:bg-muted/40 flex cursor-pointer items-start gap-3 rounded-lg border p-3"
            >
              <RadioGroupItem
                id={`${id}-${option.value}`}
                value={option.value}
                className="mt-0.5"
              />
              <span className="grid gap-0.5">
                <span className="text-sm font-medium">{option.title}</span>
                <span className="text-muted-foreground text-sm">{option.note}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
        <div className="flex items-center gap-2">
          <Checkbox
            id={`${id}-follow`}
            checked={follow}
            onCheckedChange={(checked) => setFollow(checked === true)}
          />
          <Label htmlFor={`${id}-follow`} className="font-normal">
            Always follow this device&apos;s time zone
          </Label>
        </div>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => {
              onDismiss?.()
              onOpenChange(false)
            }}
          >
            Not now
          </Button>
          <Button type="button" disabled={pending} onClick={() => void submit()}>
            {pending ? "Saving…" : pick === "device" ? "Update time zone" : "Keep my time zone"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
