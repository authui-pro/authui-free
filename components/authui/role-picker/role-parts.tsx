import type { ReactNode } from "react"

import { LockIcon, TriangleAlertIcon, ExternalLinkIcon, CrownIcon, ShieldIcon, UsersIcon, CreditCardIcon, EyeIcon, IdCardIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import type { Role } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file 57b159c0 · MIT License · https://authui.pro/license

/** A lock and a short muted line: why a role can't be picked, "Only owners and admins…". */
export function LockLine({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "text-muted-foreground flex min-w-0 items-start gap-1.5 text-[13px] leading-snug [&>svg]:mt-0.5 [&>svg]:size-3.5 [&>svg]:flex-none",
        className,
      )}
    >
      <LockIcon />
      <span className="min-w-0">{children}</span>
    </span>
  )
}

/** An amber note (what someone loses, no seats left); `<b>` inside is the lead-in. */
export function WarnNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        "flex min-w-0 items-start gap-2 rounded-lg border border-amber-600/30 bg-amber-500/10 p-3 text-[13px] leading-normal text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200 [&_b]:font-medium [&>svg]:mt-px [&>svg]:size-4 [&>svg]:flex-none",
        className,
      )}
    >
      <TriangleAlertIcon />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

/** "Edit permissions ↗": a link-styled button to your permissions page. */
export function PermissionsLink({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="link"
      onClick={onClick}
      className="text-foreground h-auto gap-1 px-0 text-[13px] underline underline-offset-4"
    >
      Edit permissions
      <ExternalLinkIcon className="size-3.5" />
    </Button>
  )
}

/** A role's icon on a small muted tile: crown, shield, people, card, eye, badge. */
export function RoleIcon({
  role,
  active = false,
  className,
}: {
  role: Role
  active?: boolean
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-7 flex-none place-items-center rounded-md [&_svg]:size-4",
        active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
        className,
      )}
    >
      {role === "owner" && (
        <CrownIcon />
      )}
      {role === "admin" && (
        <ShieldIcon />
      )}
      {role === "member" && (
        <UsersIcon />
      )}
      {role === "billing" && (
        <CreditCardIcon />
      )}
      {role === "viewer" && (
        <EyeIcon />
      )}
      {role === "guest" && (
        <IdCardIcon />
      )}
    </span>
  )
}

/** "No seat": a guest takes no seat of the plan. */
export function NoSeatBadge() {
  return (
    <span className="bg-muted text-foreground inline-flex w-fit items-center rounded-md px-2 py-0.5 text-xs font-medium">
      No seat
    </span>
  )
}

/**
 * The view after an action, in place of the form: a picture, a title, what happened and the
 * buttons (Undo, Done).
 */
export function DoneView({
  art,
  title,
  children,
  footer,
  className,
}: {
  art?: ReactNode
  title: ReactNode
  children?: ReactNode
  footer?: ReactNode
  className?: string
}) {
  return (
    <div role="status" className={cn("grid justify-items-center gap-3 text-center", className)}>
      {art}
      {title}
      {children}
      {footer && (
        <div className="mt-2 flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-center">
          {footer}
        </div>
      )}
    </div>
  )
}
