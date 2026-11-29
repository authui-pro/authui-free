import type { ReactNode } from "react"

import { LockIcon } from "lucide-react"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file a43103e2 · MIT License · https://authui.pro/license

/** Who can see the instructions: a lock and one muted line in a bordered box. */
export function PrivacyNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "text-muted-foreground m-0 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[13px] [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0",
        className,
      )}
    >
      <LockIcon />
      <span>{children}</span>
    </p>
  )
}
