import type { ChangeEvent } from "react"

import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { countOf, INSTRUCTIONS_MAX } from "./instructions"

// Copyright (c) 2026 AuthUI · shared file a2e3e61b · MIT License · https://authui.pro/license

/**
 * One instruction field: a label over a textarea with "116 / 1,500" in its corner (`counter`).
 * `readOnly` shows saved text on a muted ground.
 */
export function InstructionField({
  id,
  label,
  value,
  onChange,
  counter = true,
  readOnly = false,
  autoFocus,
  max = INSTRUCTIONS_MAX,
  className,
}: {
  id: string
  label: string
  value: string
  onChange?: (value: string) => void
  counter?: boolean
  readOnly?: boolean
  autoFocus?: boolean
  max?: number
  className?: string
}) {
  return (
    <div className={cn("grid gap-2", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <Textarea
          id={id}
          value={value}
          maxLength={max}
          readOnly={readOnly}
          autoFocus={autoFocus}
          aria-describedby={counter ? `${id}-count` : undefined}
          onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange?.(event.target.value)}
          className={cn(
            "min-h-24 resize-none",
            counter && "pb-7",
            readOnly && "bg-muted/60 dark:bg-muted/40 min-h-0 focus-visible:ring-0",
          )}
        />
        {counter && (
          <span
            id={`${id}-count`}
            className="text-muted-foreground pointer-events-none absolute right-3 bottom-2 text-xs tabular-nums"
          >
            {countOf(value, max)}
          </span>
        )}
      </div>
    </div>
  )
}
