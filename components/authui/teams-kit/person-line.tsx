import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { MemberAvatar, type AvatarSize } from "./member-avatar"
import type { Person } from "./types"

// Copyright (c) 2026 AuthUI · shared file effb8021 · MIT License · https://authui.pro/license

/**
 * Avatar + name over a muted line (email by default): the person cell of tables, menus and
 * pickers. `badge` sits after the name (a `RoleBadge`, "You"); `you` adds " (you)".
 */
export function PersonLine({
  person,
  size = "md",
  detail,
  badge,
  you = false,
  dim = false,
  className,
}: {
  person: Pick<Person, "name" | "email"> & { avatarUrl?: string | null }
  size?: AvatarSize
  /** The muted line; default the email. */
  detail?: ReactNode
  badge?: ReactNode
  you?: boolean
  dim?: boolean
  className?: string
}) {
  return (
    <div className={cn("flex min-w-0 items-center", size === "sm" ? "gap-2" : "gap-3", className)}>
      <MemberAvatar person={person} size={size} dim={dim} />
      <div className="grid min-w-0 leading-snug">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-medium">
            {person.name}
            {you && <span className="text-muted-foreground font-normal"> (you)</span>}
          </span>
          {badge}
        </span>
        <span className="text-muted-foreground truncate text-[13px]">{detail ?? person.email}</span>
      </div>
    </div>
  )
}
