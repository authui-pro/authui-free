import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 96995508 · MIT License · https://authui.pro/license

/** An icon on a tinted tile. */
export function IconTile({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "bg-primary/10 text-primary grid size-9 shrink-0 place-items-center rounded-lg [&_svg]:size-4",
        className,
      )}
    >
      {children}
    </span>
  )
}
