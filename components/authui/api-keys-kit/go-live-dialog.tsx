"use client"

import { useCallback, useId, useState, type ReactNode } from "react"

import { ChevronRightIcon, LoaderCircleIcon } from "lucide-react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

import { EnvBadge, TestModeBar } from "../api-kit/status-badge"
import type { Environment } from "../api-kit/types"
import { GoLiveSwitchGlassArt } from "../illustrations/go-live-switch-glass-art"

// Copyright (c) 2026 AuthUI · shared file 5a5fe737 · MIT License · https://authui.pro/license

/** One row of the Test vs Live comparison; `both` spans the two columns (e.g. Keys). */
export interface EnvironmentRow {
  label: string
  test?: ReactNode
  live?: ReactNode
  both?: ReactNode
}

/** What changes between test and live mode. Pass your own numbers ("1,284 customers"). */
export const ENVIRONMENT_ROWS: readonly EnvironmentRow[] = [
  { label: "Keys", both: "Test keys only reach test data" },
  { label: "Data", test: "Sample data", live: "Your customers" },
  { label: "Webhooks", test: "Test endpoints", live: "Live endpoints" },
  { label: "Emails", test: "Caught, not sent", live: "Sent to users" },
]

/** The keys of the shortcut that toggles the mode: ⌘ (Ctrl) + Shift + L. */
export const ENVIRONMENT_SHORTCUT = ["⌘", "⇧", "L"] as const

const SKIP_KEY = "authui:skip-live-confirm"

function readSkip() {
  try {
    return window.sessionStorage.getItem(SKIP_KEY) === "1"
  } catch {
    return false
  }
}

function writeSkip(skip: boolean) {
  try {
    if (skip) window.sessionStorage.setItem(SKIP_KEY, "1")
    else window.sessionStorage.removeItem(SKIP_KEY)
  } catch {
    // Storage is blocked: the dialog simply asks again.
  }
}

/**
 * "Switch to live mode?": the only direction that asks (test → live). A Test vs Live comparison,
 * an optional "Don't ask again this session" and the shortcut hint; Stay in test / Switch to live.
 */
export function GoLiveDialog({
  open,
  onOpenChange,
  onConfirm,
  rows = ENVIRONMENT_ROWS,
  askAgain = true,
  shortcut = true,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Switches to live; `skip` = the person ticked "Don't ask again this session". */
  onConfirm: (skip: boolean) => void | Promise<void>
  rows?: readonly EnvironmentRow[]
  /** Shows "Don't ask again this session". */
  askAgain?: boolean
  /** Shows the ⌘⇧L hint in the footer. */
  shortcut?: boolean
}) {
  const id = useId()
  const [skip, setSkip] = useState(false)
  const [pending, setPending] = useState(false)

  async function confirm() {
    setPending(true)
    try {
      await onConfirm(skip)
      onOpenChange(false)
    } finally {
      setPending(false)
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
    >
      <AlertDialogContent className="gap-4 sm:max-w-md">
        <GoLiveSwitchGlassArt className="justify-self-center" />
        <AlertDialogHeader className="place-items-center! text-center!">
          <AlertDialogTitle className="text-lg font-semibold">
            Switch to live mode?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Everything you do from here touches real customers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="divide-y overflow-hidden rounded-lg border text-[13px]">
          <div className="bg-muted/50 grid grid-cols-[72px_minmax(0,1fr)_16px_minmax(0,1fr)] items-center gap-2 px-3 py-2">
            <span />
            <EnvBadge environment="test" className="justify-self-center" />
            <span />
            <EnvBadge environment="live" className="justify-self-center" />
          </div>
          {rows.map((row) => (
            <div
              key={row.label}
              className="grid min-h-9 grid-cols-[72px_minmax(0,1fr)_16px_minmax(0,1fr)] items-center gap-2 px-3 py-2"
            >
              <span className="text-muted-foreground">{row.label}</span>
              {row.both !== undefined ? (
                <span className="col-span-3 text-center">{row.both}</span>
              ) : (
                <>
                  <span className="text-muted-foreground text-center text-balance">{row.test}</span>
                  <ChevronRightIcon className="text-muted-foreground size-4" />
                  <span className="text-center font-medium text-balance tabular-nums">
                    {row.live}
                  </span>
                </>
              )}
            </div>
          ))}
        </div>
        {askAgain && (
          <div className="flex items-center gap-2">
            <Checkbox
              id={`${id}-skip`}
              checked={skip}
              onCheckedChange={(checked) => setSkip(checked === true)}
              disabled={pending}
            />
            <Label htmlFor={`${id}-skip`} className="font-normal">
              Don&apos;t ask again this session
            </Label>
          </div>
        )}
        <AlertDialogFooter className={cn(shortcut && "sm:items-center")}>
          {shortcut && (
            <span className="text-muted-foreground mr-auto hidden items-center gap-1.5 text-[13px] sm:inline-flex">
              Shortcut
              <KbdGroup>
                {ENVIRONMENT_SHORTCUT.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </KbdGroup>
            </span>
          )}
          <AlertDialogCancel disabled={pending}>Stay in test</AlertDialogCancel>
          <Button type="button" disabled={pending} onClick={() => void confirm()}>
            {pending && (
              <LoaderCircleIcon className="size-4 animate-spin" />
            )}
            Switch to live
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/**
 * The mode change with its confirmation: `request("live")` opens `dialog` (unless the person chose
 * not to be asked again this session); going back to test never asks. Render `dialog` once. The
 * dialog's open state is the hook's own, or yours with `confirmOpen` + `onConfirmOpenChange`.
 */
export function useEnvironmentChange({
  environment,
  onEnvironmentChange,
  askAgain = true,
  shortcut = false,
  rows,
  confirmOpen,
  onConfirmOpenChange,
}: {
  environment: Environment
  onEnvironmentChange: (next: Environment) => void | Promise<void>
  /** Offers "Don't ask again this session". */
  askAgain?: boolean
  /** Shows the ⌘⇧L hint (when you listen for the shortcut). */
  shortcut?: boolean
  rows?: readonly EnvironmentRow[]
  /** The go-live confirmation's open state (controlled). */
  confirmOpen?: boolean
  onConfirmOpenChange?: (open: boolean) => void
}) {
  const [ownOpen, setOwnOpen] = useState(false)
  const open = confirmOpen ?? ownOpen
  const setOpen = useCallback(
    (next: boolean) => {
      setOwnOpen(next)
      onConfirmOpenChange?.(next)
    },
    [onConfirmOpenChange],
  )

  const request = useCallback(
    (next: Environment) => {
      if (next === environment) return
      if (next === "live" && !(askAgain && readSkip())) setOpen(true)
      else void onEnvironmentChange(next)
    },
    [askAgain, environment, onEnvironmentChange, setOpen],
  )

  const dialog = (
    <GoLiveDialog
      open={open}
      onOpenChange={setOpen}
      rows={rows}
      askAgain={askAgain}
      shortcut={shortcut}
      onConfirm={async (skip) => {
        if (askAgain) writeSkip(skip)
        await onEnvironmentChange("live")
      }}
    />
  )

  return { request, dialog }
}

/**
 * The test-mode strip ("Test mode · You're viewing test data") with Switch to live, which asks
 * first like `useEnvironmentChange`. Shows only in test mode; `top` for the very top of a layout.
 */
export function EnvironmentBar({
  environment,
  onEnvironmentChange,
  askAgain = true,
  rows,
  top = false,
  className,
}: {
  environment: Environment
  onEnvironmentChange: (next: Environment) => void | Promise<void>
  askAgain?: boolean
  rows?: readonly EnvironmentRow[]
  top?: boolean
  className?: string
}) {
  const { request, dialog } = useEnvironmentChange({
    environment,
    onEnvironmentChange,
    askAgain,
    rows,
  })
  return (
    <>
      {environment === "test" && (
        <TestModeBar top={top} onSwitch={() => request("live")} className={className} />
      )}
      {dialog}
    </>
  )
}
