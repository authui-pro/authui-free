"use client"

import { LogOutIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { PersonAvatar } from "../../../entities/person"
import { CURRENT_USER } from "../../../shared/api/people"
import { HELP_CENTER_PAGES, HELP_CENTER_SIGN_OUT } from "../../../shared/config/routes"
import { useHelpCenterNavigate } from "../../../shared/lib/navigation"
import { BellGlyph, UserGlyph } from "../../../shared/ui/icons"

// Copyright (c) 2026 AuthUI · shared file d298b612 · MIT License · https://authui.pro/license

export function AccountMenu() {
  const navigate = useHelpCenterNavigate()
  const { person, email } = CURRENT_USER
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account: ${person.name}`}
        className="focus-visible:ring-ring/50 grid size-10 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-3 md:size-8"
      >
        <PersonAvatar person={person} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-background w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-2.5 py-1.5">
            <PersonAvatar person={person} className="size-8" />
            <span className="grid min-w-0">
              <span className="text-foreground truncate text-sm font-medium">{person.name}</span>
              <span className="truncate text-xs font-normal">{email}</span>
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => navigate(HELP_CENTER_PAGES.account.href)}>
            <UserGlyph />
            Account
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate(HELP_CENTER_PAGES.notifications.href)}>
            <BellGlyph />
            Notifications
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate(HELP_CENTER_SIGN_OUT)}>
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
