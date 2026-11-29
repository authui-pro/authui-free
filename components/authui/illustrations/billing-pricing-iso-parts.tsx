import type { ComponentProps } from "react"

// Copyright (c) 2026 AuthUI · shared file cb86f6aa · MIT License · https://authui.pro/license

/** Windows of the plan buildings: white by day, periwinkle at night (never yellow). */
export const PLAN_ISO_WIN = "fill-white dark:fill-[#7d8fd9]"

/** One window on a building face. */
export function PlanIsoWin(props: ComponentProps<"polygon">) {
  return <polygon className={PLAN_ISO_WIN} {...props} />
}
