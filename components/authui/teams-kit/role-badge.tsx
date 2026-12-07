import type { ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import { roleLabel } from "./roles"
import type { Role } from "./types"

// Copyright (c) 2026 AuthUI · shared file d89e54dc · MIT License · https://authui.pro/license

/** A role, plan or "You" label: shadcn/ui's outline `Badge` (pass any text as `children`). */
export function RoleBadge({
  role,
  children,
  className,
}: {
  role?: Role
  children?: ReactNode
  className?: string
}) {
  return (
    <Badge variant="outline" className={cn("text-foreground flex-none font-medium", className)}>
      {children ?? (role ? roleLabel(role) : null)}
    </Badge>
  )
}
