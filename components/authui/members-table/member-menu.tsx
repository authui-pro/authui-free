"use client"

import { EllipsisIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import type { MemberRow } from "./members-data"

// Copyright (c) 2026 AuthUI · shared file 504397e5 · MIT License · https://authui.pro/license

/** A short reason after a disabled item: "In Okta", "Transfer ownership first". */
const Hint = ({ children }: { children: string }) => (
  <span className="text-muted-foreground ml-auto pl-3 text-xs">{children}</span>
)

/**
 * The "…" menu of a member row. Your own row: View profile, Leave organization… (off for an
 * owner: "Transfer ownership first"). A suspended member: View profile, Reactivate (off when a
 * directory manages them: "In Okta"), Remove…. A guest: View profile, Extend access…, Remove
 * guest…. Anyone else: View profile, Change role…, Add to
 * team (the `teams` they're not in), Suspend…, Remove…. An item renders only with its callback.
 */
export function MemberMenu({
  member,
  you = false,
  teams = [],
  onViewProfile,
  onChangeRole,
  onAddToTeam,
  onSuspend,
  onReactivate,
  onExtend,
  onRemove,
  onLeave,
}: {
  member: MemberRow
  you?: boolean
  teams?: readonly string[]
  onViewProfile?: () => void
  onChangeRole?: () => void
  onAddToTeam?: (team: string) => void
  onSuspend?: () => void
  onReactivate?: () => void
  /** Guests: "Extend access…". */
  onExtend?: () => void
  onRemove?: () => void
  onLeave?: () => void
}) {
  const suspended = member.status === "suspended"
  const owner = member.role === "owner"
  const open = teams.filter((team) => !member.teams?.includes(team))
  const items = []
  if (onViewProfile)
    items.push(
      <DropdownMenuItem key="profile" onClick={onViewProfile}>
        View profile
      </DropdownMenuItem>,
    )
  if (you) {
    if (onLeave)
      items.push(
        <DropdownMenuItem key="leave" disabled={owner} onClick={onLeave}>
          Leave organization…
          {owner && <Hint>Transfer ownership first</Hint>}
        </DropdownMenuItem>,
      )
  } else if (suspended) {
    if (member.directory)
      items.push(
        <DropdownMenuItem key="reactivate" disabled>
          Reactivate
          <Hint>{`In ${member.directory}`}</Hint>
        </DropdownMenuItem>,
      )
    else if (onReactivate)
      items.push(
        <DropdownMenuItem key="reactivate" onClick={onReactivate}>
          Reactivate
        </DropdownMenuItem>,
      )
  } else if (member.role === "guest") {
    if (onExtend)
      items.push(
        <DropdownMenuItem key="extend" onClick={onExtend}>
          Extend access…
        </DropdownMenuItem>,
      )
  } else if (!owner) {
    if (onChangeRole)
      items.push(
        <DropdownMenuItem key="role" onClick={onChangeRole}>
          Change role…
        </DropdownMenuItem>,
      )
    if (onAddToTeam && open.length > 0)
      items.push(
        <DropdownMenuSeparator key="teams-rule" />,
        <DropdownMenuGroup key="teams">
          <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
            Add to team
          </DropdownMenuLabel>
          {open.map((team) => (
            <DropdownMenuItem key={team} onClick={() => onAddToTeam(team)}>
              {team}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>,
      )
    if (onSuspend)
      items.push(
        <DropdownMenuSeparator key="suspend-rule" />,
        <DropdownMenuItem key="suspend" onClick={onSuspend}>
          Suspend…
        </DropdownMenuItem>,
      )
  }
  if (onRemove && !you && !owner)
    items.push(
      ...(items.length > 0 && (suspended || !onSuspend || member.role === "guest")
        ? [<DropdownMenuSeparator key="remove-rule" />]
        : []),
      <DropdownMenuItem key="remove" variant="destructive" onClick={onRemove}>
        {member.role === "guest" ? "Remove guest…" : "Remove…"}
      </DropdownMenuItem>,
    )
  if (items.length === 0) return <span className="block size-8" aria-hidden="true" />
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${member.name}`}
        className="text-muted-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground inline-grid size-8 place-items-center rounded-md [&_svg]:size-4"
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {items}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
