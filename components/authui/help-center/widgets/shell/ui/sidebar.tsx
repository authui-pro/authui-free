"use client"

import { useId, type ReactNode } from "react"

import { ChevronsUpDownIcon, SettingsIcon, LifeBuoyIcon, MessageCircleIcon, ActivityIcon, BookOpenIcon, SparklesIcon, ShieldCheckIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { requestCounts } from "../../../entities/request"
import { useHelpCenterWorkspace, WorkspaceTile } from "../../../entities/workspace"
import { REQUESTS } from "../../../shared/api/requests"
import { HELP_CENTER_PAGES, type HelpCenterNav } from "../../../shared/config/routes"
import { HelpCenterLink, useHelpCenterNavigate } from "../../../shared/lib/navigation"
import { BellGlyph, PlusGlyph, TicketGlyph, UserGlyph } from "../../../shared/ui/icons"

// Copyright (c) 2026 AuthUI · shared file e97d6070 · MIT License · https://authui.pro/license

function WorkspaceSwitcher() {
  const navigate = useHelpCenterNavigate()
  const { workspace, workspaces, switchWorkspace } = useHelpCenterWorkspace()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="bg-card hover:bg-muted focus-visible:ring-ring/50 flex h-11 w-full items-center gap-2 rounded-lg border px-2 text-left outline-none focus-visible:ring-3">
        <WorkspaceTile workspace={workspace} />
        {/* Named by its visible text, with what it does first. */}
        <span className="sr-only">Switch workspace: </span>
        <span className="grid min-w-0 flex-1 leading-4">
          <span className="truncate text-[13px] font-medium">{workspace.name}</span>
          <span className="text-muted-foreground truncate text-xs">{workspace.plan}</span>
        </span>
        <ChevronsUpDownIcon className="text-muted-foreground size-4 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="bg-background w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={workspace.id}
            onValueChange={(value) => switchWorkspace(value)}
          >
            {workspaces.map((w) => (
              <DropdownMenuRadioItem key={w.id} value={w.id} className="gap-2">
                <WorkspaceTile workspace={w} />
                <span className="grid min-w-0">
                  <span className="truncate">{w.name}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {w.role} · {w.plan}
                  </span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate(HELP_CENTER_PAGES.account.href)}>
          <SettingsIcon />
          Manage workspaces
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface NavItem {
  id: HelpCenterNav
  label: string
  icon: ReactNode
  count?: number
  countLabel?: string
}

const NAV: readonly { label: string; items: readonly NavItem[] }[] = [
  {
    label: "Support",
    items: [
      {
        id: "overview",
        label: "Overview",
        icon: (
          <LifeBuoyIcon />
        ),
      },
      {
        id: "requests",
        label: "My requests",
        count: requestCounts(REQUESTS).open,
        countLabel: "open",
        icon: <TicketGlyph />,
      },
      {
        id: "new-request",
        label: "New request",
        icon: <PlusGlyph />,
      },
      {
        id: "chat",
        label: "Live chat",
        icon: (
          <MessageCircleIcon />
        ),
      },
      {
        id: "status",
        label: "System status",
        icon: (
          <ActivityIcon />
        ),
      },
    ],
  },
  {
    label: "Resources",
    items: [
      {
        id: "guides",
        label: "Guides",
        icon: (
          <BookOpenIcon />
        ),
      },
      {
        id: "changelog",
        label: "Changelog",
        icon: (
          <SparklesIcon />
        ),
      },
      {
        id: "security",
        label: "Trust & data",
        icon: (
          <ShieldCheckIcon />
        ),
      },
    ],
  },
  {
    label: "Settings",
    items: [
      {
        id: "account",
        label: "Account",
        icon: <UserGlyph />,
      },
      {
        id: "notifications",
        label: "Notifications",
        icon: <BellGlyph />,
      },
    ],
  },
]

/** The switcher and the page links; `dense` (the desktop aside) has 32px rows, else 40px. */
export function SidebarBody({
  active,
  dense = false,
  onNavigate,
}: {
  active: HelpCenterNav | undefined
  dense?: boolean
  onNavigate?: () => void
}) {
  const id = useId()
  return (
    <div className="grid content-start gap-6 px-3 py-6">
      <WorkspaceSwitcher />
      <nav aria-label="Help Center" className="grid gap-6">
        {NAV.map((group, index) => (
          <div key={group.label} className="grid gap-0.5">
            <p
              id={`${id}-${index}`}
              className="text-muted-foreground px-2 pb-1 text-xs font-semibold tracking-wider uppercase"
            >
              {group.label}
            </p>
            <ul aria-labelledby={`${id}-${index}`} className="grid gap-0.5">
              {group.items.map((item) => {
                const on = item.id === active
                return (
                  <li key={item.id}>
                    <HelpCenterLink
                      href={HELP_CENTER_PAGES[item.id].href}
                      aria-current={on ? "page" : undefined}
                      onClick={onNavigate}
                      className={cn(
                        "focus-visible:ring-ring/50 flex items-center gap-2 rounded-md px-2 text-[13px] outline-none focus-visible:ring-3 [&_svg]:size-4 [&_svg]:shrink-0",
                        dense ? "h-8" : "h-10",
                        on
                          ? "bg-card text-foreground ring-border dark:bg-muted font-medium shadow-xs ring-1 dark:ring-0"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                      {item.count !== undefined && (
                        <span className="text-muted-foreground ml-auto text-xs tabular-nums">
                          {item.count}
                          <span className="sr-only"> {item.countLabel}</span>
                        </span>
                      )}
                    </HelpCenterLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  )
}
