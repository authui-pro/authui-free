"use client"

import type { ReactNode } from "react"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Copyright (c) 2026 AuthUI · shared file 406f3ad5 · MIT License · https://authui.pro/license

/**
 * A segmented control for one short choice (12-hour / 24-hour, Comfortable / Compact): the
 * project's tabs list, without panels. Name it with `aria-label` or `aria-labelledby`.
 */
export function Segmented({
  value,
  options,
  onValueChange,
  disabled,
  className,
  ...aria
}: {
  value: string
  options: readonly { value: string; label: ReactNode }[]
  onValueChange: (value: string) => void
  disabled?: boolean
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}) {
  return (
    <Tabs value={value} onValueChange={(next) => onValueChange(String(next))}>
      <TabsList className={className} {...aria}>
        {options.map((option) => (
          <TabsTrigger
            key={option.value}
            value={option.value}
            disabled={disabled}
            className="gap-1.5 px-2.5 [&_svg]:size-3.5"
          >
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
