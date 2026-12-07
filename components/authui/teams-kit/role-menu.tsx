"use client"

import { ChevronDownIcon, CheckIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { roleLabel } from "./roles"
import type { Role } from "./types"

// Copyright (c) 2026 AuthUI · shared file b27a4523 · MIT License · https://authui.pro/license

/** The short line next to each role in the menu. */
export const ROLE_HINTS: Record<Role, string> = {
  owner: "Full control",
  admin: "Members, teams, SSO",
  member: "Use the app",
  billing: "Invoices only",
  viewer: "Read only",
  guest: "Shared projects, no seat",
}

const TRIGGER = {
  default: "h-9 w-full justify-between rounded-md border px-3 text-sm shadow-xs dark:bg-input/30",
  sm: "h-8 w-full justify-between rounded-md border px-2.5 text-[13px] shadow-xs dark:bg-input/30",
  badge: "h-6 gap-1 rounded-md border px-2 text-xs font-medium",
} as const

/**
 * A role picker: a select-like trigger and a menu of `roles`, each with its short hint and a
 * check on the current one; `unavailable` roles follow, greyed out with why ("Owner · Use
 * Transfer ownership instead"). `size="badge"` makes the trigger a role badge (table cells).
 */
export function RoleMenu({
  value,
  onChange,
  roles = ["admin", "member", "billing", "viewer", "guest"],
  unavailable = [{ role: "owner", reason: "Use Transfer ownership instead" }],
  label = "Role",
  size = "default",
  id,
  ariaLabel,
  disabled = false,
  align = "start",
  className,
}: {
  value: Role
  onChange: (role: Role) => void
  roles?: readonly Role[]
  /** Roles shown greyed out after a line, with the reason. */
  unavailable?: readonly { role: Role; reason: string }[]
  /** The menu's heading ("Role", "Role for kai@example.com"). */
  label?: string
  size?: keyof typeof TRIGGER
  id?: string
  ariaLabel?: string
  disabled?: boolean
  align?: "start" | "end"
  className?: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        id={id}
        aria-label={ariaLabel}
        disabled={disabled}
        className={cn(
          "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 inline-flex items-center gap-2 outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50",
          TRIGGER[size],
          className,
        )}
      >
        <span className="truncate">{roleLabel(value)}</span>
        <ChevronDownIcon className={cn("text-muted-foreground flex-none", size === "badge" ? "size-3" : "size-4")} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-72 max-w-[calc(100vw-2rem)]">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">{label}</DropdownMenuLabel>
          {roles.map((role) => (
            <DropdownMenuItem key={role} onClick={() => onChange(role)} className="gap-3">
              <span className="flex-1">{roleLabel(role)}</span>
              <span className="text-muted-foreground text-xs">{ROLE_HINTS[role]}</span>
              <CheckIcon className={cn("size-4 flex-none", role !== value && "invisible")} />
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {unavailable.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {unavailable.map(({ role, reason }) => (
                <DropdownMenuItem key={role} disabled className="gap-3">
                  <span className="flex-1">{roleLabel(role)}</span>
                  <span className="text-muted-foreground text-xs">{reason}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
