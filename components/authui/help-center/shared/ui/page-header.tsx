import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { HelpCenterLink } from "../lib/navigation"
import { ArrowLeftGlyph } from "./icons"
import { FOCUS } from "./styles"

// Copyright (c) 2026 AuthUI · shared file a55f1676 · MIT License · https://authui.pro/license

/** The link back to the page above. */
export function BackLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  return (
    <HelpCenterLink
      href={href}
      className={cn(
        FOCUS,
        "text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 justify-self-start rounded-sm text-[13px] [&_svg]:size-3.5",
        className,
      )}
    >
      <ArrowLeftGlyph />
      {children}
    </HelpCenterLink>
  )
}

/**
 * The top of a page: its `h1` with a line under it, a `back` link and a row of badges (`eyebrow`)
 * over it, and the page's actions (`children`) on the right.
 */
export function PageHeader({
  title,
  description,
  eyebrow,
  back,
  className,
  children,
}: {
  title: ReactNode
  description?: ReactNode
  eyebrow?: ReactNode
  back?: ReactNode
  className?: string
  children?: ReactNode
}) {
  return (
    <div className="grid gap-3">
      {back}
      <div className={cn("flex flex-wrap items-end justify-between gap-3", className)}>
        <div className="min-w-0">
          {eyebrow && <div className="mb-1 flex flex-wrap items-center gap-2">{eyebrow}</div>}
          <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
          {description && <p className="text-muted-foreground mt-1">{description}</p>}
        </div>
        {children}
      </div>
    </div>
  )
}

/** A section's `h2`, with a line under it and an action on the right. */
export function SectionTitle({
  id,
  title,
  detail,
  action,
  className,
}: {
  id: string
  title: string
  detail?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-2", className)}>
      <div>
        <h2 id={id} className="text-base font-semibold">
          {title}
        </h2>
        {detail && <p className="text-muted-foreground mt-0.5 text-[13px]">{detail}</p>}
      </div>
      {action}
    </div>
  )
}
