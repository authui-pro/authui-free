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

import { MatchDeviceSettingsArt } from "../illustrations/match-device-settings-art"

// Copyright (c) 2026 AuthUI · accessibility 1.0.0 · MIT License · https://authui.pro/license

/** What the device asks for that the account has off. */
export interface DeviceAsks {
  reduceMotion: boolean
  highContrast: boolean
}

export interface MatchDeviceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The settings the device asks for (only those that are on are listed). */
  asks: DeviceAsks
  /** Applies the ticked ones. Return `{ error }` to keep the dialog open with a message. */
  onApply: (
    apply: Partial<DeviceAsks>,
  ) => Promise<{ error?: string } | void> | { error?: string } | void
  /** "Not now" (remember it, so the dialog doesn't come back at once). */
  onDismiss?: () => void
}

const ITEMS = [
  { key: "reduceMotion", title: "Reduce motion", note: "Turn off animations and auto-play" },
  { key: "highContrast", title: "High contrast", note: "Stronger borders and darker text" },
] as const

/**
 * Offers the device's accessibility settings (prefers-reduced-motion, prefers-contrast) when the
 * account has them off: a checklist and "Apply N settings".
 */
export function MatchDeviceDialog({
  open,
  onOpenChange,
  asks,
  onApply,
  onDismiss,
}: MatchDeviceDialogProps) {
  const id = useId()
  const listed = ITEMS.filter((item) => asks[item.key])
  const [ticked, setTicked] = useState<Record<string, boolean>>({
    reduceMotion: true,
    highContrast: true,
  })
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const count = listed.filter((item) => ticked[item.key]).length
  const wants = [asks.reduceMotion && "less motion", asks.highContrast && "more contrast"]
    .filter(Boolean)
    .join(" and ")

  async function apply() {
    setPending(true)
    setError(null)
    try {
      const result = await onApply(
        Object.fromEntries(
          listed.filter((item) => ticked[item.key]).map((item) => [item.key, true]),
        ),
      )
      if (result?.error) setError(result.error)
      else onOpenChange(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Couldn't save. Try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
    >
      <DialogContent showCloseButton={false} className="gap-5 sm:max-w-md">
        <MatchDeviceSettingsArt className="-mx-6 -mt-2 justify-self-center" />
        <DialogHeader>
          <DialogTitle>Match your device settings?</DialogTitle>
          <DialogDescription>Your device asks for {wants}. Use the same here?</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          {listed.map((item) => (
            <label
              key={item.key}
              htmlFor={`${id}-${item.key}`}
              className="has-data-checked:border-primary flex cursor-pointer items-start gap-3 rounded-lg border p-3"
            >
              <Checkbox
                id={`${id}-${item.key}`}
                checked={ticked[item.key] === true}
                onCheckedChange={(checked) =>
                  setTicked((current) => ({ ...current, [item.key]: checked === true }))
                }
                className="mt-0.5"
              />
              <span className="grid gap-0.5">
                <span className="text-sm font-medium">{item.title}</span>
                <span className="text-muted-foreground text-sm">{item.note}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="text-muted-foreground text-xs">
          Change these any time in Settings › Accessibility.
        </p>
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
          <Button type="button" disabled={pending || count === 0} onClick={() => void apply()}>
            {pending ? "Applying…" : `Apply ${String(count)} setting${count === 1 ? "" : "s"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
