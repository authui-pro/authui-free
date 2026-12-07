import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { ASSIGNABLE_ROLES, ROLES } from "../teams-kit/roles"
import type { Role } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file 70f71cb6 · MIT License · https://authui.pro/license

/**
 * A role select: each role with what it can do; Owner is listed off ("Use Transfer ownership
 * instead") unless `owner` is false. `roles` defaults to the assignable ones (add "guest" for
 * invitations). `size="sm"` fits a table row.
 */
export function RoleSelect({
  value,
  onChange,
  roles = ASSIGNABLE_ROLES,
  owner = true,
  disabled = false,
  size = "default",
  id,
  label,
  className,
}: {
  value: Role
  onChange: (role: Role) => void
  roles?: readonly Role[]
  owner?: boolean
  disabled?: boolean
  size?: "sm" | "default"
  id?: string
  /** For screen readers: "Role of Sam Lee". */
  label?: string
  className?: string
}) {
  const pick = (next: string) => {
    if (roles.includes(next as Role)) onChange(next as Role)
  }
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        if (typeof next === "string") pick(next)
      }}
    >
      <SelectTrigger
        id={id}
        aria-label={label}
        size={size}
        className={cn(size === "sm" ? "w-28" : "w-32", className)}
      >
        <SelectValue>{ROLES[value].label}</SelectValue>
      </SelectTrigger>
      <SelectContent align="start" className="min-w-60">
        {roles.map((role) => (
          <SelectItem key={role} value={role} className="py-1.5">
            <span className="grid gap-0.5">
              <span className="font-medium">{ROLES[role].label}</span>
              <span className="text-muted-foreground text-xs">
                {role === "guest" ? "No seat · only shared projects" : ROLES[role].description}
              </span>
            </span>
          </SelectItem>
        ))}
        {owner && (
          <>
            <SelectSeparator />
            <SelectItem value="owner" disabled className="py-1.5">
              <span className="grid gap-0.5">
                <span className="font-medium">Owner</span>
                <span className="text-muted-foreground text-xs">
                  Use Transfer ownership instead
                </span>
              </span>
            </SelectItem>
          </>
        )}
      </SelectContent>
    </Select>
  )
}
