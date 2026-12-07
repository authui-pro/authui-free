"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"

import { CheckIcon, CopyIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file aca9fafc · MIT License · https://authui.pro/license

/**
 * Copies text and remembers it for `timeout` ms (the "Copied" state). `copy` resolves false
 * when the browser refuses (no permission, insecure page).
 */
export function useCopy(timeout = 1500) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy(text: string) {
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
 * A read-only value (mono: an invite link, an ACS URL, a DNS record) with an outline Copy
 * button that says "Copied" for a moment. Long values fade at the right; `stack` (narrow
 * dialogs) wraps the value and puts Copy under it. `label` / `description` make it a field.
 */
export function CopyField({
  value,
  label,
  description,
  stack = false,
  mono = true,
  copyLabel = "Copy",
  onCopied,
  disabled = false,
  className,
}: {
  value: string
  label?: ReactNode
  description?: ReactNode
  stack?: boolean
  mono?: boolean
  copyLabel?: string
  onCopied?: () => void
  disabled?: boolean
  className?: string
}) {
  const id = useId()
  const { copied, copy } = useCopy()
  return (
    <div className={cn("grid min-w-0 gap-2", className)}>
      {label && (
        <span id={`${id}-label`} className="text-sm font-medium">
          {label}
        </span>
      )}
      <div className={cn("flex min-w-0 gap-2", stack && "flex-col")}>
        <output
          aria-labelledby={label ? `${id}-label` : undefined}
          className={cn(
            "border-input bg-muted/50 flex min-h-9 min-w-0 flex-1 items-center rounded-md border px-3 text-[13px]",
            mono && "font-mono",
            stack
              ? "py-2 break-all"
              : "overflow-hidden [mask-image:linear-gradient(90deg,#000_calc(100%-2rem),transparent)] whitespace-nowrap",
          )}
        >
          {value}
        </output>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn("flex-none", stack && "self-end")}
          onClick={() => {
            void copy(value).then((ok) => ok && onCopied?.())
          }}
        >
          {copied ? (
            <CheckIcon />
          ) : (
            <CopyIcon />
          )}
          {copied ? "Copied" : copyLabel}
          <span aria-live="polite" className="sr-only">
            {copied ? "Copied to the clipboard" : ""}
          </span>
        </Button>
      </div>
      {description && <p className="text-muted-foreground m-0 text-[13px]">{description}</p>}
    </div>
  )
}
