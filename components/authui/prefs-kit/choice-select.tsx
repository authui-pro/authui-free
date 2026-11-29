"use client"

import type { ReactNode } from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 9b637e93 · MIT License · https://authui.pro/license

/** A choice of a select: its value and what the list shows. */
export interface Choice {
  value: string
  label: string
}

/**
 * One select over plain choices, the same in every project: `icon` sits in the trigger before
 * the chosen label. Give it an `id` (for its label) or an `aria-label`.
 */
export function ChoiceSelect({
  id,
  value,
  choices,
  onValueChange,
  disabled,
  icon,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": describedBy,
}: {
  id?: string
  value: string
  choices: readonly Choice[]
  onValueChange: (value: string) => void
  disabled?: boolean
  icon?: ReactNode
  className?: string
  "aria-label"?: string
  "aria-describedby"?: string
}) {
  const label = choices.find((choice) => choice.value === value)?.label ?? value
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        if (typeof next === "string") onValueChange(next)
      }}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        className={cn("w-full", className)}
      >
        {icon && <span className="text-muted-foreground [&_svg]:size-4">{icon}</span>}
        <SelectValue>{label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {choices.map((choice) => (
          <SelectItem key={choice.value} value={choice.value}>
            {choice.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
