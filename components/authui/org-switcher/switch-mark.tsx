import { Loader2Icon, CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file c3f5df6e · MIT License · https://authui.pro/license

/** The end of a row: a spinner while switching to it, a check on the current one, else room. */
export function SwitchMark({
  current,
  switching,
  className,
}: {
  current: boolean
  switching: boolean
  className?: string
}) {
  if (switching)
    return (
      <Loader2Icon aria-label="Switching" className={cn("size-4 flex-none animate-spin", className)} />
    )
  if (current)
    return (
      <CheckIcon aria-label="Current" className={cn("size-4 flex-none", className)} />
    )
  return <span aria-hidden="true" className={cn("size-4 flex-none", className)} />
}
