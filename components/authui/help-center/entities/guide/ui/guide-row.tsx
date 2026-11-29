import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { HelpCenterLink } from "../../../shared/lib/navigation"
import { GuideGlyph } from "../../../shared/ui/icons"
import { FOCUS } from "../../../shared/ui/styles"

// Copyright (c) 2026 AuthUI · shared file 2a843565 · MIT License · https://authui.pro/license

/** A link to a guide in a list: its icon (or `icon`), the title, then `children`. */
export function GuideRow({
  href,
  title,
  icon,
  className,
  children,
}: {
  href: string
  title: string
  icon?: ReactNode
  className?: string
  children?: ReactNode
}) {
  return (
    <HelpCenterLink
      href={href}
      className={cn(FOCUS, "group flex items-start gap-2 rounded-md py-2.5 sm:py-1.5", className)}
    >
      {/* Icon and extras sit on the title's first line when it wraps. */}
      <span className="flex h-[1lh] shrink-0 items-center">
        {icon ?? <GuideGlyph className="text-muted-foreground size-4 shrink-0" />}
      </span>
      <span className="min-w-0 flex-1 group-hover:underline">{title}</span>
      {children && <span className="flex h-[1lh] shrink-0 items-center">{children}</span>}
    </HelpCenterLink>
  )
}
