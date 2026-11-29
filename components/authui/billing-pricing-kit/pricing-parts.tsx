"use client"

import type { ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import type { BillingInterval } from "../billing-kit/types"
import { Segmented } from "../prefs-kit/segmented"
import { PricingIcon, type PricingIconName } from "./pricing-icon"

// Copyright (c) 2026 AuthUI · shared file e2e038fc · MIT License · https://authui.pro/license

/** A tinted status badge: ok (Save 20%, Active), warn (Expires soon), danger (Failed). */
export function ToneBadge({
  tone,
  className,
  children,
}: {
  tone: "ok" | "warn" | "danger"
  className?: string
  children: ReactNode
}) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "rounded-md border-transparent px-2 font-medium",
        tone === "ok" && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
        tone === "warn" && "bg-orange-500/15 text-orange-700 dark:text-orange-400",
        tone === "danger" && "bg-destructive/10 text-destructive",
        className,
      )}
    >
      {children}
    </Badge>
  )
}

/** The Monthly | Yearly switch, with the yearly saving ("Save 20%") on Yearly. */
export function PeriodToggle({
  value,
  onValueChange,
  saving,
  className,
}: {
  value: BillingInterval
  onValueChange: (value: BillingInterval) => void
  /** Whole percent saved on Yearly; no badge when 0. */
  saving: number
  className?: string
}) {
  return (
    <Segmented
      aria-label="Billing period"
      value={value}
      onValueChange={(next) => onValueChange(next === "year" ? "year" : "month")}
      className={className}
      options={[
        { value: "month", label: "Monthly" },
        {
          value: "year",
          label: (
            <>
              Yearly
              {saving > 0 && <ToneBadge tone="ok">Save {saving}%</ToneBadge>}
            </>
          ),
        },
      ]}
    />
  )
}

/** − [n] + : a seat count between `min` and `max`, from the project's Button and Input. */
export function SeatStepper({
  value,
  min,
  max = 999,
  onValueChange,
  disabled,
  label = "Seats",
  className,
}: {
  value: number
  min: number
  max?: number
  onValueChange: (value: number) => void
  disabled?: boolean
  label?: string
  className?: string
}) {
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round(next)))
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex flex-none items-center gap-1", className)}
    >
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={`Fewer ${label.toLowerCase()}`}
        disabled={disabled || value <= min}
        onClick={() => onValueChange(clamp(value - 1))}
      >
        <PricingIcon name="minus" className="size-4" />
      </Button>
      <Input
        type="number"
        inputMode="numeric"
        aria-label={label}
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(event) => {
          const next = Number(event.target.value)
          if (Number.isFinite(next) && event.target.value !== "") onValueChange(clamp(next))
        }}
        className="h-8 w-14 [appearance:textfield] px-1 text-center tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={`More ${label.toLowerCase()}`}
        disabled={disabled || value >= max}
        onClick={() => onValueChange(clamp(value + 1))}
      >
        <PricingIcon name="plus" className="size-4" />
      </Button>
    </div>
  )
}

/** What stands in for a picture when illustrations are off: an icon in a 44px circle. */
export function ArtIcon({ name, className }: { name: PricingIconName; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-muted text-foreground grid size-11 flex-none place-items-center rounded-full border",
        className,
      )}
    >
      <PricingIcon name={name} className="size-5" />
    </span>
  )
}

/** A spinner for buttons while an action is pending. */
export function Spinner({ className }: { className?: string }) {
  return <PricingIcon name="loader" className={cn("size-4 animate-spin", className)} />
}

/** A feature line with a check in front. */
export function CheckItem({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <li className={cn("flex items-start gap-2.5", className)}>
      <PricingIcon name="check" className="text-muted-foreground mt-0.5 size-4 flex-none" />
      <span>{children}</span>
    </li>
  )
}
