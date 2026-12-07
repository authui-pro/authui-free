"use client"

import type { ReactNode } from "react"

import { CheckIcon } from "lucide-react"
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

import type { InviteTeam } from "./invite-members-data"

// Copyright (c) 2026 AuthUI · shared file 5f168fc8 · MIT License · https://authui.pro/license

const VISIBILITY = { open: "Open", invite: "Invite only", private: "Private" } as const

/**
 * "Add to team": a menu of `teams` (with who can join each) where a click picks or unpicks a
 * team (`multiple`) or picks the one team, and "No team" clears. `children` is the trigger's
 * content.
 */
export function TeamMenu({
  teams,
  selected,
  onChange,
  multiple = true,
  children,
  ariaLabel,
  disabled = false,
  triggerClassName,
}: {
  teams: readonly InviteTeam[]
  selected: readonly string[]
  onChange: (ids: string[]) => void
  multiple?: boolean
  children: ReactNode
  ariaLabel?: string
  disabled?: boolean
  triggerClassName?: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={ariaLabel}
        disabled={disabled}
        className={cn(
          "focus-visible:ring-ring/50 inline-flex items-center gap-1.5 outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50",
          triggerClassName,
        )}
      >
        {children}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60 max-w-[calc(100vw-2rem)]">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Add to team</DropdownMenuLabel>
          {teams.map((team) => {
            const on = selected.includes(team.id)
            return (
              <DropdownMenuItem
                key={team.id}
                className="gap-3"
                onClick={() =>
                  onChange(
                    multiple
                      ? on
                        ? selected.filter((id) => id !== team.id)
                        : [...selected, team.id]
                      : [team.id],
                  )
                }
              >
                <span className="flex-1 truncate">{team.name}</span>
                {team.visibility && (
                  <span className="text-muted-foreground text-xs">
                    {VISIBILITY[team.visibility]}
                  </span>
                )}
                <CheckIcon className={cn("size-4 flex-none", !on && "invisible")} />
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onChange([])}>No team</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
