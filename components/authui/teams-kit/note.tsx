import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file dfbb88ec · MIT License · https://authui.pro/license

/**
 * A quiet bordered note: an icon (any icon element, 16px, muted) and 13px muted text, e.g.
 * "Files and comments you made stay in Example Inc." `tone="info"` tints it blue (a tip about
 * what happens next); `<b>` inside reads in the foreground colour.
 */
export function Note({
  icon,
  tone = "muted",
  role = "note",
  children,
  className,
}: {
  icon?: ReactNode
  tone?: "muted" | "info"
  role?: "note" | "status" | "alert"
  children: ReactNode
  className?: string
}) {
  return (
    <div
      role={role}
      className={cn(
        "flex min-w-0 items-start gap-2 rounded-lg border p-3 text-[13px] leading-normal [&_b]:font-medium [&>svg]:mt-px [&>svg]:size-4 [&>svg]:flex-none",
        tone === "info"
          ? "border-blue-600/25 bg-blue-500/10 text-blue-800 dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-blue-300"
          : "text-muted-foreground [&_b]:text-foreground",
        className,
      )}
    >
      {icon}
      <div className="min-w-0">{children}</div>
    </div>
  )
}
