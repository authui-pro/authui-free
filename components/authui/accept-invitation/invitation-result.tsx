import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file b26dce5a · MIT License · https://authui.pro/license

/**
 * The centered layout of every result state (You joined, declined, expired…): a picture, an
 * optional status badge, the heading, a muted lead, a full-width `body` and the buttons (side by side from `sm`,
 * stacked full width below).
 */
export function InvitationResult({
  art,
  badge,
  title,
  children,
  body,
  actions,
  footer,
  className,
}: {
  art: ReactNode
  badge?: ReactNode
  title: string
  children?: ReactNode
  /** Full-width content under the lead (account rows, an organization row, a note). */
  body?: ReactNode
  actions?: ReactNode
  footer?: ReactNode
  className?: string
}) {
  return (
    <div
      role="status"
      className={cn("grid justify-items-center gap-4 text-center text-sm", className)}
    >
      {art}
      {badge}
      <div className="grid justify-items-center gap-2">
        <h2 className="m-0 text-xl leading-tight font-semibold tracking-tight">{title}</h2>
        {children && (
          <div className="text-muted-foreground max-w-[26rem] leading-relaxed">{children}</div>
        )}
      </div>
      {body && <div className="grid w-full gap-3 text-left">{body}</div>}
      {actions && (
        <div className="flex w-full flex-col-reverse justify-center gap-2 pt-1 sm:w-auto sm:flex-row">
          {actions}
        </div>
      )}
      {footer}
    </div>
  )
}

/**
 * An identity provider's letter tile ("O" for Okta): text only, never a fetched logo. `inverted`
 * for a tile inside a primary button.
 */
export function ProviderTile({
  name,
  inverted = false,
  className,
}: {
  name: string
  inverted?: boolean
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-5 flex-none place-items-center rounded-[5px] text-[11px] leading-none font-semibold",
        inverted ? "bg-primary-foreground text-primary" : "bg-muted text-foreground border",
        className,
      )}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
}
