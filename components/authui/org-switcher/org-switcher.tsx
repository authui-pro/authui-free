"use client"

import { useState } from "react"

import { PlusIcon, MailIcon, SlidersHorizontalIcon, ChevronsUpDownIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { ErrorText } from "../teams-kit/error-text"
import { MemberAvatar } from "../teams-kit/member-avatar"
import { OrgAvatar } from "../teams-kit/org-avatar"
import { TeamsToaster } from "../teams-kit/teams-toast"
import { useControllable } from "../teams-kit/use-controllable"
import type { TeamsResult } from "../teams-kit/use-teams-action"
import { InvitationsPanel } from "./invitations-panel"
import {
  orgMeta,
  PERSONAL,
  showJoinedToast,
  showOrganizationCreatedToast,
  showSwitchedToast,
  type MetaParts,
  type OrgInvitation,
  type SwitcherOrganization,
  type SwitcherPerson,
} from "./org-switcher-data"
import { ShortcutKeys, useSwitchShortcuts } from "./switch-shortcuts"
import { SwitchMark } from "./switch-mark"
import { useOrgSwitcher } from "./use-org-switcher"

// Copyright (c) 2026 AuthUI · org-switcher 1.0.0 · MIT License · https://authui.pro/license

export { PERSONAL, showJoinedToast, showOrganizationCreatedToast, showSwitchedToast, TeamsToaster }

/** What the menu shows: the organizations, or the pending invitations. */
export type OrgSwitcherView = "list" | "invitations"

export interface OrgSwitcherProps {
  /** The organizations the person belongs to, in your order (⌘1 is the first). */
  organizations: readonly SwitcherOrganization[]
  /** The signed-in person: their personal account is one more choice. */
  person?: SwitcherPerson
  /** The current organization's id, or `PERSONAL` (controlled). */
  currentId?: string
  /** Default: the first organization. */
  defaultCurrentId?: string
  onCurrentChange?: (id: string) => void
  /**
   * Switches on your backend (set the active organization of the session); an organization id or
   * `PERSONAL`. Return a `TeamsError` (or throw) to stay, with the error in the menu.
   */
  onSwitch: (id: string) => TeamsResult
  /** Whether the menu is open (controlled). */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** What the search field starts with. */
  defaultSearch?: string
  /** Pending invitations to other organizations ("Invitations · 1"). */
  invitations?: readonly OrgInvitation[]
  /** Accepts on your backend: the organization joins the list and becomes current. */
  onAcceptInvitation?: (invitationId: string) => TeamsResult
  onDeclineInvitation?: (invitationId: string) => TeamsResult
  /** Undo in the "Invitation declined" toast. Without it, no Undo. */
  onUndoDecline?: (invitationId: string) => TeamsResult
  /** Which view the menu shows (controlled). */
  view?: OrgSwitcherView
  defaultView?: OrgSwitcherView
  onViewChange?: (view: OrgSwitcherView) => void
  /** For the invitations' dates. */
  locale?: string
  timeZone?: string
  /** Opens "Settings & members" of the current organization. */
  onManage?: (organizationId: string) => void
  /** Opens your Create organization flow (then call `showOrganizationCreatedToast`). */
  onCreateOrganization?: () => void
  className?: string
}

/** Which parts of an organization's line show. */
const META: MetaParts = {
  plan: true,
  members: true,
  role: true,
}

/**
 * The organization switcher of a sidebar header: a button with the current organization's logo,
 * name and plan, and a menu with
 * a search field,
 * the person's organizations (one click switches; `onSwitch`, then a "Switched to…" toast)
 * with ⌘1–⌘9
 * , their personal account
 * , pending invitations to accept or decline
 * . Controlled or not (`open`, `currentId`).
 */
export function OrgSwitcher({
  organizations,
  person,
  currentId,
  defaultCurrentId,
  onCurrentChange,
  onSwitch,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  defaultSearch = "",
  invitations,
  onAcceptInvitation,
  onDeclineInvitation,
  onUndoDecline,
  view: viewProp,
  defaultView = "list",
  onViewChange,
  locale,
  timeZone,
  onManage,
  onCreateOrganization,
  className,
}: OrgSwitcherProps) {
  const switcher = useOrgSwitcher({
    organizations,
    currentId,
    defaultCurrentId,
    onCurrentChange,
    onSwitch,
    invitations,
    onAcceptInvitation,
    onDeclineInvitation,
    onUndoDecline,
  })
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [search, setSearch] = useState(defaultSearch)
  const browsing = search.trim() === ""
  function openChange(next: boolean) {
    setOpen(next)
    if (!next) setView("list")
    if (!next) setSearch("")
  }

  async function pick(id: string) {
    if (await switcher.switchTo(id)) openChange(false)
  }

  useSwitchShortcuts(
    switcher.orgs.map((org) => org.id),
    (id) => void pick(id),
  )

  const current = switcher.currentOrg
  const currentLine = current
    ? orgMeta(current, { plan: META.plan, members: META.members, planWord: true })
    : ""
  const personal = switcher.current === PERSONAL && person ? person : undefined
  const triggerName = current?.name ?? personal?.name ?? "Choose organization"
  const triggerLine = personal ? "Personal account" : currentLine

  const list = (
    <Command className="rounded-[inherit]">
      <CommandInput
        placeholder="Find organization…"
        value={search}
        onValueChange={setSearch}
        aria-label="Find organization"
      />
      <CommandList className="max-h-[min(28rem,70dvh)]">
        <CommandEmpty className="grid justify-items-center gap-2 px-3 py-6">
          <span className="text-muted-foreground">
            No organizations match{" "}
            <span className="text-foreground font-medium">“{search.trim()}”</span>
          </span>
          {onCreateOrganization && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                openChange(false)
                onCreateOrganization()
              }}
            >
              <PlusIcon />
              Create organization
            </Button>
          )}
        </CommandEmpty>
        <CommandGroup heading="Organizations">
          {switcher.orgs.map((org) => {
            const index = switcher.orgs.indexOf(org)
            const meta = orgMeta(org, META)
            const isCurrent = org.id === switcher.current
            return (
              <CommandItem
                key={org.id}
                value={`${org.name} ${org.slug}`}
                aria-current={isCurrent || undefined}
                onSelect={() => void pick(org.id)}
                className="gap-3 py-2"
              >
                <OrgAvatar org={org} />
                <span className="grid min-w-0 flex-1">
                  <span className="truncate font-medium">{org.name}</span>
                  {meta && <span className="text-muted-foreground truncate text-xs">{meta}</span>}
                </span>
                <CommandShortcut className="flex items-center gap-2 tracking-normal">
                  <ShortcutKeys index={index} />
                  <SwitchMark current={isCurrent} switching={switcher.switching === org.id} />
                </CommandShortcut>
              </CommandItem>
            )
          })}
        </CommandGroup>
        {person && (
          <>
            {browsing && <CommandSeparator />}
            <CommandGroup>
              <CommandItem
                value={`${person.name} personal account`}
                aria-current={switcher.current === PERSONAL || undefined}
                onSelect={() => void pick(PERSONAL)}
                className="gap-3 py-2"
              >
                <MemberAvatar person={person} />
                <span className="grid min-w-0 flex-1">
                  <span className="truncate font-medium">{person.name}</span>
                  <span className="text-muted-foreground text-xs">Personal account</span>
                </span>
                <CommandShortcut className="flex items-center tracking-normal">
                  <SwitchMark
                    current={switcher.current === PERSONAL}
                    switching={switcher.switching === PERSONAL}
                  />
                </CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </>
        )}
        {browsing && switcher.invitations.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup>
              <CommandItem value="Invitations" onSelect={() => setView("invitations")}>
                <MailIcon className="text-muted-foreground" />
                <span className="flex-1">Invitations</span>
                <CommandShortcut className="tabular-nums">
                  {switcher.invitations.length}
                </CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </>
        )}
        {browsing && onManage && current && (
          <>
            <CommandSeparator />
            <CommandGroup>
              <CommandItem
                value="Settings & members"
                onSelect={() => {
                  openChange(false)
                  onManage(current.id)
                }}
              >
                <SlidersHorizontalIcon className="text-muted-foreground" />
                Settings & members
              </CommandItem>
            </CommandGroup>
          </>
        )}
        {browsing && onCreateOrganization && (
          <>
            <CommandSeparator />
            <CommandGroup>
              <CommandItem
                value="Create organization"
                onSelect={() => {
                  openChange(false)
                  onCreateOrganization()
                }}
              >
                <PlusIcon className="text-muted-foreground" />
                Create organization
              </CommandItem>
            </CommandGroup>
          </>
        )}
      </CommandList>
      <ErrorText error={switcher.switchError} className="px-3 pt-1 pb-2" />
    </Command>
  )

  return (
    <Popover open={open} onOpenChange={openChange}>
      <PopoverTrigger
        aria-label="Switch organization"
        className={cn(
          "hover:bg-muted aria-expanded:bg-muted focus-visible:ring-ring/50 flex w-full max-w-64 min-w-0 items-center gap-2.5 rounded-lg p-2 text-left outline-none focus-visible:ring-3",
          className,
        )}
      >
        {current && <OrgAvatar org={current} />}
        {personal && <MemberAvatar person={personal} />}
        <span className="grid min-w-0 flex-1">
          <span className="truncate text-sm font-semibold">{triggerName}</span>
          {triggerLine && (
            <span className="text-muted-foreground truncate text-xs">{triggerLine}</span>
          )}
        </span>
        <ChevronsUpDownIcon className="text-muted-foreground size-4 flex-none" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-96 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0"
      >
        {view === "invitations" ? (
          <InvitationsPanel
            className="p-3"
            invitations={switcher.invitations}
            busy={switcher.inviteBusy}
            error={switcher.inviteError}
            format={{ locale, timeZone }}
            onBack={() => setView("list")}
            onAccept={(invitation) =>
              void switcher.accept(invitation).then((ok) => {
                if (ok) setView("list")
              })
            }
            onDecline={(invitation) =>
              void switcher.decline(invitation).then((ok) => {
                if (ok) setView("list")
              })
            }
          />
        ) : (
          list
        )}
      </PopoverContent>
    </Popover>
  )
}
