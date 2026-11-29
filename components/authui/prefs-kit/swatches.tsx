"use client"

import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 6f80fc5b · MIT License · https://authui.pro/license

/** An accent the app offers: its value, name and a CSS colour to show. */
export interface Accent {
  value: string
  label: string
  color: string
}

/** Accent colours as round swatches (radio buttons named by their colour), the chosen one ticked. */
export function Swatches({
  name,
  value,
  accents,
  onValueChange,
  disabled,
  className,
  ...aria
}: {
  name: string
  value: string
  accents: readonly Accent[]
  onValueChange: (value: string) => void
  disabled?: boolean
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}) {
  return (
    <div role="radiogroup" className={cn("flex flex-wrap items-center gap-2", className)} {...aria}>
      {accents.map((accent) => {
        const on = accent.value === value
        return (
          <label
            key={accent.value}
            title={accent.label}
            className="has-[:focus-visible]:ring-ring/50 relative grid size-7 cursor-pointer place-items-center rounded-full text-white has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 has-[:focus-visible]:ring-[3px]"
            style={{ backgroundColor: accent.color }}
          >
            <input
              type="radio"
              name={name}
              value={accent.value}
              checked={on}
              disabled={disabled}
              onChange={() => onValueChange(accent.value)}
              aria-label={accent.label}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                "ring-offset-background pointer-events-none absolute inset-0 rounded-full ring-offset-2",
                on && "ring-foreground/70 ring-2",
              )}
            />
            {on && (
              <CheckIcon className="size-3.5" />
            )}
          </label>
        )
      })}
    </div>
  )
}
