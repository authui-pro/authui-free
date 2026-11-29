"use client"

import { useEffect, useId, useRef } from "react"

import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import type { Environment } from "../api-kit/types"
import { useEnvironmentChange, type EnvironmentRow } from "../api-keys-kit/go-live-dialog"
import { EnvironmentBar as GoLiveBar } from "../api-keys-kit/go-live-dialog"

// Copyright (c) 2026 AuthUI · environment-switch 1.0.0 · MIT License · https://authui.pro/license

export interface EnvironmentSwitchProps {
  /** The mode your app shows: test data or live data. */
  environment: Environment
  /** Switch the mode on your backend (or in the session) and reload what the page shows. */
  onEnvironmentChange: (next: Environment) => void | Promise<void>
  /** What changes between the modes, for the go-live confirmation (default: keys, data, webhooks, emails). */
  rows?: readonly EnvironmentRow[]
  /** The go-live confirmation's open state (controlled; e.g. open at once in a preview). */
  confirmOpen?: boolean
  onConfirmOpenChange?: (open: boolean) => void
  className?: string
}

const ASK_AGAIN = true

/** The mode change, with the go-live confirmation when it's on. */
function useModeChange(props: EnvironmentSwitchProps) {
  return useEnvironmentChange({ ...props, askAgain: ASK_AGAIN, shortcut: true })
}

/**
 * A "Test mode" switch for your header. Going live
 * asks first (what changes, Stay in test / Switch to live)
 * ; going back to test never asks. ⌘⇧L (Ctrl+Shift+L) toggles.
 */
export function EnvironmentSwitch(props: EnvironmentSwitchProps) {
  const id = useId()
  const { request, dialog } = useModeChange(props)
  const latest = useRef({ request, environment: props.environment })
  useEffect(() => {
    latest.current = { request, environment: props.environment }
  }, [request, props.environment])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || !event.shiftKey) return
      if (event.key.toLowerCase() !== "l") return
      event.preventDefault()
      const { request: change, environment } = latest.current
      change(environment === "test" ? "live" : "test")
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <div className={cn("flex items-center gap-2", props.className)}>
      <Switch
        id={`${id}-test`}
        checked={props.environment === "test"}
        onCheckedChange={(checked) => request(checked ? "test" : "live")}
        className="data-checked:bg-amber-600 data-[state=checked]:bg-amber-600 dark:data-checked:bg-amber-400 dark:data-[state=checked]:bg-amber-400"
      />
      <Label htmlFor={`${id}-test`} className="text-sm font-medium">
        Test mode
      </Label>
      {dialog}
    </div>
  )
}

/**
 * The test-mode strip across the top of every page: render it at the top of your layout; it
 * shows only in test mode, and "Switch to live" goes live
 * after the same confirmation
 * .
 */
export function EnvironmentBar(props: EnvironmentSwitchProps) {
  return <GoLiveBar {...props} askAgain={ASK_AGAIN} top />
}
