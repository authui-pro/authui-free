"use client"

import { useState } from "react"

import { ChevronDownIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { ErrorText } from "../teams-kit/error-text"
import { PersonLine } from "../teams-kit/person-line"
import { showTeamsToast, TeamsToaster } from "../teams-kit/teams-toast"
import type { Member, Role } from "../teams-kit/types"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { countLabel, shiftCounts, type RoleCounts } from "./role-picker-data"
import type { RoleDirectory } from "./role-picker-data"
import { GUEST_REASON } from "./role-picker-data"
import {
  endSentence,
  PICKABLE_ROLES,
  ROLE_INFO,
  roleChangedTitle,
  type RoleChange,
} from "./role-picker-data"
import { LockLine } from "./role-parts"

// Copyright (c) 2026 AuthUI · role-picker 1.0.0 · MIT License · https://authui.pro/license

export { TeamsToaster }

/** "Mia Chen is now an Admin" + what the role can do, with Undo when `onUndo` is given. */
export function showRoleChangedToast(
  name: string,
  role: Role,
  { onUndo, duration }: { onUndo?: () => void; duration?: number } = {},
) {
  return showTeamsToast({
    title: roleChangedTitle(name, role),
    description: ROLE_INFO[role].gives,
    ...(onUndo && { action: { label: "Undo", onClick: onUndo } }),
    ...(duration !== undefined && { duration }),
  })
}

/** A member as the role picker lists them. */
export interface RolePickerMember extends Member {
  /** Their role comes from an identity provider's group: the menu is locked, with why. */
  directory?: RoleDirectory | null
}

export interface RolePickerProps {
  /** "Change what each person can do in Example Inc." */
  organizationName: string
  members: readonly RolePickerMember[]
  /** The signed-in person: their own role shows locked. */
  currentUserId: string
  /**
   * Gives a member a new role on your backend. Return a `TeamsError` (or throw) to keep the old
   * role and show why. Undo in the toast calls it again with the previous role.
   */
  onChangeRole: (change: RoleChange) => TeamsResult
  /** The viewer can't change roles (not an owner or admin): every menu is off. */
  readOnly?: boolean
  /** How many people have each role ("2 people" in the menu); the block keeps it current. */
  counts?: RoleCounts
  /** A member whose role menu starts open. */
  defaultMenuOpen?: string | null
  /** A member whose "Set by Okta" explanation starts open. */
  defaultDirectoryOpen?: string | null
  title?: string
  className?: string
}

/**
 * "Members": each person with a role menu (Admin, Member, Billing, Viewer
 * with what they can do
 * ); Owner
 * and Guest
 * can't be picked. Your own role and owners show locked. A pick calls `onChangeRole` and shows a
 * toast with Undo (mount `TeamsToaster` once in your app).
 */
export function RolePicker({
  organizationName,
  members,
  currentUserId,
  onChangeRole,
  readOnly = false,
  counts,
  defaultMenuOpen = null,
  defaultDirectoryOpen = null,
  title = "Members",
  className,
}: RolePickerProps) {
  const [roles, setRoles] = useState<Record<string, Role>>({})
  const [moves, setMoves] = useState<{ from: Role; to: Role }[]>([])
  const shown = counts ? shiftCounts(counts, moves) : undefined
  const action = useTeamsAction()
  const roleOf = (member: RolePickerMember) => roles[member.id] ?? member.role

  async function change(member: RolePickerMember, from: Role, to: Role, undo = false) {
    if (from === to) return
    if (!(await action.run(() => onChangeRole({ memberId: member.id, role: to })))) return
    setRoles((current) => ({ ...current, [member.id]: to }))
    setMoves((current) => [...current, { from, to }])
    if (undo) {
      showTeamsToast({ title: `${member.name} is back to ${ROLE_INFO[to].label}` })
      return
    }
    showRoleChangedToast(member.name, to, { onUndo: () => void change(member, to, from, true) })
  }

  return (
    <div
      className={cn(
        "bg-card text-card-foreground w-full min-w-0 rounded-xl border shadow-sm",
        className,
      )}
    >
      <div className="grid gap-1 px-6 pt-6 pb-4">
        <h3 className="m-0 text-base font-semibold">{title}</h3>
        <p className="text-muted-foreground m-0 text-sm">
          Change what each person can do in {endSentence(organizationName)}
        </p>
      </div>
      <ul className="m-0 list-none p-0">
        {members.map((member) => {
          const role = roleOf(member)
          const you = member.id === currentUserId
          const locked = you || role === "owner" || role === "guest"
          const managed = member.directory ?? null
          return (
            <li
              key={member.id}
              className="flex flex-col gap-2 border-t px-6 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <PersonLine person={member} you={you} className="flex-1" />
              {locked ? (
                <div className="grid justify-items-start gap-0.5 sm:justify-items-end">
                  <LockLine className="text-foreground text-sm">{ROLE_INFO[role].label}</LockLine>
                  <span className="text-muted-foreground text-[13px]">
                    {you
                      ? "You can’t change your own role"
                      : role === "owner"
                        ? "Use Transfer ownership instead"
                        : "Guests are managed in Guest access"}
                  </span>
                </div>
              ) : (
                <>
                  {managed && (
                    <DirectoryRole
                      member={member}
                      directory={managed}
                      label={ROLE_INFO[role].label}
                      defaultOpen={defaultDirectoryOpen === member.id}
                    />
                  )}
                  {!managed && (
                    <DropdownMenu defaultOpen={defaultMenuOpen === member.id}>
                      <DropdownMenuTrigger
                        aria-label={`Role for ${member.name}: ${ROLE_INFO[role].label}`}
                        disabled={readOnly || action.pending}
                        className="border-input dark:bg-input/30 hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-expanded:border-ring inline-flex h-8 w-32 flex-none items-center gap-2 rounded-md border bg-transparent px-2.5 text-left text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:opacity-50"
                      >
                        <span className="truncate">{ROLE_INFO[role].label}</span>
                        <ChevronDownIcon className="text-muted-foreground ml-auto size-4 flex-none" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
                        <DropdownMenuRadioGroup
                          value={role}
                          onValueChange={(next) => {
                            const picked = PICKABLE_ROLES.find((item) => item === next)
                            if (picked) void change(member, role, picked)
                          }}
                        >
                          {PICKABLE_ROLES.map((item) => (
                            <DropdownMenuRadioItem key={item} value={item} className="items-start">
                              <span className="grid min-w-0 gap-0.5 py-0.5">
                                <span className="font-medium">{ROLE_INFO[item].label}</span>
                                <span className="text-muted-foreground text-xs">
                                  {ROLE_INFO[item].description}
                                </span>
                                {shown?.[item] !== undefined && (
                                  <span className="text-muted-foreground text-xs tabular-nums">
                                    {countLabel(item, shown[item])}
                                  </span>
                                )}
                              </span>
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem disabled className="items-start">
                          <span className="grid min-w-0 gap-0.5 py-0.5">
                            <span className="font-medium">{ROLE_INFO.guest.label}</span>
                            <span className="text-xs">{GUEST_REASON}</span>
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem disabled className="items-start">
                          <span className="grid min-w-0 gap-0.5 py-0.5">
                            <span className="font-medium">{ROLE_INFO.owner.label}</span>
                            <span className="text-xs">Use Transfer ownership instead.</span>
                          </span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </>
              )}
            </li>
          )
        })}
      </ul>
      <ErrorText error={action.error} className="border-t px-6 py-3" />
      <div className="border-t px-6 py-4">
        <LockLine>Only owners and admins can change this.</LockLine>
      </div>
    </div>
  )
}

/**
 * A role set by the identity provider: a locked select that explains itself ("Set by Okta group
 * it-admins: change their groups in Okta").
 */
function DirectoryRole({
  member,
  directory,
  label,
  defaultOpen,
}: {
  member: RolePickerMember
  directory: RoleDirectory
  label: string
  defaultOpen: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="grid justify-items-start gap-1 sm:justify-items-end">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          aria-label={`Role for ${member.name}: ${label}, set by ${directory.provider}`}
          className="border-input bg-muted/40 text-muted-foreground hover:bg-muted focus-visible:border-ring focus-visible:ring-ring/50 inline-flex h-8 w-32 flex-none items-center gap-2 rounded-md border px-2.5 text-left text-sm outline-none focus-visible:ring-[3px]"
        >
          <span className="truncate">{label}</span>
          <ChevronDownIcon className="ml-auto size-4 flex-none opacity-60" />
        </PopoverTrigger>
        <PopoverContent align="end" className="grid w-72 gap-2 text-sm">
          <p className="m-0 font-medium">
            Set by {directory.provider} group {directory.group}
          </p>
          <p className="text-muted-foreground m-0 text-[13px]">
            {member.name}’s role comes from {directory.provider}. Change their groups in{" "}
            {directory.provider}; the next sync updates the role here.
          </p>
          <div className="flex justify-end pt-1">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
              Got it
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      <LockLine>
        Set by {directory.provider} group {directory.group}
      </LockLine>
    </div>
  )
}
