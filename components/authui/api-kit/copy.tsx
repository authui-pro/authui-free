"use client"

import { useEffect, useRef, useState } from "react"

import { CheckIcon, Loader2Icon, LockIcon, CopyIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file f590df49 · MIT License · https://authui.pro/license

/**
 * Copies text to the clipboard and remembers it for `timeout` ms (the "Copied" state).
 * `copy` resolves false when the browser refuses (no permission, insecure page).
 */
export function useCopy(timeout = 1500) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      return false
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), timeout)
    return true
  }
  return { copied, copy }
}

/**
 * A copy button: a ghost icon (`variant="icon"`, inside code headers and fields) or an outline
 * button with a label (next to a field). `value` is the text, or an async getter that returns it
 * (e.g. after the user confirms it's them; null = cancelled, nothing is copied).
 */
export function CopyButton({
  value,
  variant = "icon",
  label = "Copy",
  copiedLabel = "Copied",
  locked = false,
  disabled,
  onCopied,
  className,
}: {
  value: string | (() => Promise<string | null | undefined>)
  variant?: "icon" | "label"
  label?: string
  copiedLabel?: string
  /** Shows a lock instead of the copy icon: copying asks the user to confirm it's them. */
  locked?: boolean
  disabled?: boolean
  onCopied?: () => void
  className?: string
}) {
  const { copied, copy } = useCopy()
  const [pending, setPending] = useState(false)

  async function run() {
    let text: string | null | undefined
    if (typeof value === "string") text = value
    else {
      setPending(true)
      try {
        text = await value()
      } finally {
        setPending(false)
      }
    }
    if (text && (await copy(text))) onCopied?.()
  }

  const icon = copied ? (
    <CheckIcon />
  ) : pending ? (
    <Loader2Icon className="animate-spin" />
  ) : locked ? (
    <LockIcon />
  ) : (
    <CopyIcon />
  )

  return (
    <Button
      type="button"
      variant={variant === "icon" ? "ghost" : "outline"}
      size={variant === "icon" ? "icon-sm" : "default"}
      aria-label={variant === "icon" ? (copied ? copiedLabel : label) : undefined}
      disabled={disabled || pending}
      onClick={() => void run()}
      className={cn(
        "flex-none",
        variant === "icon" && "text-muted-foreground hover:text-foreground",
        copied &&
          "text-emerald-700 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-400",
        className,
      )}
    >
      {icon}
      {variant === "label" && (copied ? copiedLabel : label)}
      <span aria-live="polite" className="sr-only">
        {copied && variant === "icon" ? copiedLabel : ""}
      </span>
    </Button>
  )
}
