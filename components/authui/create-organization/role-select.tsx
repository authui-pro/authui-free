import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { ASSIGNABLE_ROLES, roleLabel } from "../teams-kit/roles"
import { ROLES } from "../teams-kit/roles"
import type { Role } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file e5d55ed0 · MIT License · https://authui.pro/license

/**
 * The role of the people being invited: Member, Admin, Billing, Viewer, each with what it can
 * do; Owner shows, off, with why (ownership moves with Transfer ownership).
 */
export function RoleSelect({
  id,
  value,
  onChange,
  roles = ASSIGNABLE_ROLES,
  disabled = false,
  className,
}: {
  id?: string
  value: Role
  onChange: (role: Role) => void
  roles?: readonly Role[]
  disabled?: boolean
  className?: string
}) {
  const pick = (next: string) => {
    const role = roles.find((role) => role === next)
    if (role) onChange(role)
  }
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        if (typeof next === "string") pick(next)
      }}
    >
      <SelectTrigger id={id} aria-label="Role" className={cn("w-full sm:w-32", className)}>
        <SelectValue>{roleLabel(value)}</SelectValue>
      </SelectTrigger>
      <SelectContent className="min-w-72">
        {roles.map((role) => (
          <SelectItem key={role} value={role} className="items-start py-2">
            <span className="grid gap-0.5">
              <span className="font-medium">{roleLabel(role)}</span>
              <span className="text-muted-foreground text-xs">{ROLES[role].description}</span>
            </span>
          </SelectItem>
        ))}
        <SelectSeparator />
        <SelectItem value="owner" disabled className="items-start py-2">
          <span className="grid gap-0.5">
            <span className="font-medium">Owner</span>
            <span className="text-muted-foreground text-xs">Use Transfer ownership instead</span>
          </span>
        </SelectItem>
      </SelectContent>
    </Select>
  )
}
