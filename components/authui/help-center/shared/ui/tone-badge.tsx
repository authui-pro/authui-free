import type { ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import { TONE } from "./styles"

// Copyright (c) 2026 AuthUI · shared file c847d118 · MIT License · https://authui.pro/license

/** A badge in a tone: the only badge the pages use (with `StatusBadge`). */
export function ToneBadge({
  tone,
  className,
  children,
}: {
  tone: keyof typeof TONE
  className?: string
  children: ReactNode
}) {
  return (
    <Badge variant="secondary" className={cn("border-transparent", TONE[tone], className)}>
      {children}
    </Badge>
  )
}
