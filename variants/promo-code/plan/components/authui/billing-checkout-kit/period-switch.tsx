import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { cn } from "@/lib/utils"

import type { BillingInterval } from "../billing-kit/types"
import { OK_BADGE } from "./checkout-parts"

// Copyright (c) 2026 AuthUI · shared file ce75f6b4 · MIT License · https://authui.pro/license

/** Monthly | Yearly, the yearly tab with what it saves ("Save 20%"). */
export function PeriodSwitch({
  value,
  onChange,
  saving = "Save 20%",
  disabled = false,
  className,
}: {
  value: BillingInterval
  onChange: (interval: BillingInterval) => void
  saving?: string
  disabled?: boolean
  className?: string
}) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => onChange(next === "year" ? "year" : "month")}
      className={className}
    >
      <TabsList aria-label="Billing period">
        <TabsTrigger value="month" disabled={disabled}>
          Monthly
        </TabsTrigger>
        <TabsTrigger value="year" disabled={disabled}>
          Yearly
          {saving && (
            <span className={cn("px-1.5 py-px text-xs font-medium", OK_BADGE)}>{saving}</span>
          )}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
