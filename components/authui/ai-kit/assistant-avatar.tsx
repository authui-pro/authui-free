import type { ReactNode } from "react"

import { SparklesIcon } from "lucide-react"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 34c88f18 · MIT License · https://authui.pro/license

/**
 * The assistant's avatar beside its answers: a sparkle on a soft violet circle (28px). Pass your
 * own logo as `children` to replace the sparkle.
 */
export function AssistantAvatar({
  className,
  children,
}: {
  className?: string
  children?: ReactNode
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300 [&_svg]:size-4",
        className,
      )}
    >
      {children ?? (
        <SparklesIcon />
      )}
    </span>
  )
}
