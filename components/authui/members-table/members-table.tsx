"use client"

import { useState } from "react"

import { UserPlusIcon, XIcon, SearchIcon, PlusIcon, CheckIcon, ArrowRightIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

import { FirstTeammateSeatTonalArt } from "../illustrations/first-teammate-seat-tonal-art"
import { MemberSearchBadgePencilArt } from "../illustrations/member-search-badge-pencil-art"
import { ErrorText } from "../teams-kit/error-text"
import { formatWhen } from "../teams-kit/format"
import { plural, type DateFormat } from "../teams-kit/format"
import { MemberAvatar } from "../teams-kit/member-avatar"
import { RoleBadge } from "../teams-kit/role-badge"
import { ASSIGNABLE_ROLES } from "../teams-kit/roles"
import { roleLabel } from "../teams-kit/roles"
import { SeatMeter } from "../teams-kit/seat-meter"
import { StatusBadge } from "../teams-kit/status-badge"
import { isTeamsError } from "../teams-kit/teams-error"
import { TeamsToaster } from "../teams-kit/teams-toast"
import type { DateInput, Role, Seats } from "../teams-kit/types"
import { useControllable } from "../teams-kit/use-controllable"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { InviteMembersDialog, type InviteView } from "./invite-dialog"
import {
  BulkRoleDialog,
  ChangeRoleDialog,
  RemoveMembersDialog,
  SuspendMemberDialog,
} from "./member-dialogs"
import { MemberMenu } from "./member-menu"
import {
  showAddedToTeamToast,
  showRemovedToast,
  showRoleChangedToast,
  showDoneToast,
  showSuspendedToast,
} from "./member-toasts"
import {
  directoryLocked,
  freeSeats,
  matchesQuery,
  seatsAfter,
  type AddToTeamInput,
  type ChangeRoleInput,
  type InviteInput,
  type JoinRequestPerson,
  type MemberRow,
  type RemoveMembersInput,
} from "./members-data"
import { namesOf } from "./members-data"
import { RoleSelect } from "./role-select"

// Copyright (c) 2026 AuthUI · members-table 1.0.0 · MIT License · https://authui.pro/license

export { TeamsToaster }
export type { InviteView, MemberRow }

export interface MembersTableProps {
  /** The organization: its name in dialogs, its plan when there are no seats to count. */
  organization: { name: string; plan?: string }
  /** Every member (guests too if you want them here), in your order. */
  members: readonly MemberRow[]
  /** The signed-in person: "(you)", no checkbox, their own menu. */
  viewerId?: string
  /** Seats of the plan; leave out on plans without seats ("Side Project · Free plan"). */
  seats?: Seats | null
  /** Teams people can be added to. */
  teams?: readonly string[]
  /** Owners and admins manage; others only look (default true). */
  canManage?: boolean
  /** Your data is loading (first load, or after a filter change you handle): skeleton rows. */
  loading?: boolean
  /** "Now" for "Today, 09:58" (default: the current time). */
  now?: DateInput
  locale?: string
  timeZone?: string
  title?: string
  defaultQuery?: string
  defaultRole?: Role | null
  /** Hear the filters to filter on your backend (set `loading` meanwhile). */
  onFiltersChange?: (filters: { query: string; role: Role | null }) => void
  /** People waiting to join, named in the no-results state. */
  joinRequests?: readonly JoinRequestPerson[]
  /** "Review join requests" in the no-results state (e.g. the join-requests block). */
  onReviewJoinRequests?: () => void
  /** Rows per page (default 12). */
  pageSize?: number
  /** Which rows are checked at first (member ids). */
  defaultSelected?: readonly string[]
  /** Opens a member's profile (e.g. the member-detail-sheet block): the name and View profile. */
  onViewProfile?: (member: MemberRow) => void
  /** Changes roles on your backend. Return a `TeamsError` (or throw) to keep the old role. */
  onChangeRole: (input: ChangeRoleInput) => TeamsResult
  /** Adds people to a team. Without it, no Add to team. */
  onAddToTeam?: (input: AddToTeamInput) => TeamsResult
  /** Suspends a member (signs them out, keeps the seat). Without it, no Suspend…. */
  onSuspend?: (member: MemberRow) => TeamsResult
  /** Reactivates a suspended member the app manages (not one your directory manages). */
  onReactivate?: (member: MemberRow) => TeamsResult
  /** "Leave organization…" in your own row (e.g. the leave-organization block). */
  onLeaveOrganization?: () => void
  /** Removes people (their work moves to `transferTo`). Without it, no Remove…. */
  onRemove?: (input: RemoveMembersInput) => TeamsResult
  /** Undo in the "removed" toast: restore them on your backend. Without it, no Undo. */
  onUndoRemove?: (input: RemoveMembersInput) => TeamsResult
  /** Sends invitations. Return a `TeamsError` to keep the dialog open with it. */
  onInvite: (input: InviteInput) => TeamsResult
  /** The invite dialog's view (controlled): "closed", "form", "sent", "full". */
  inviteView?: InviteView
  defaultInviteView?: InviteView
  onInviteViewChange?: (view: InviteView) => void
  /** Emails already in the invite form when it opens. */
  defaultInviteEmails?: readonly string[]
  /** How long an invitation works (default 7 days). */
  inviteDays?: number
  /** "Manage seats" when the plan is full (your billing page). */
  onManageSeats?: () => void
  className?: string
}

/** The person cell: avatar, name (opens the profile), "(you)" and the email. */
function PersonCell({
  member,
  you,
  onOpen,
}: {
  member: MemberRow
  you: boolean
  onOpen?: () => void
}) {
  const suspended = member.status === "suspended"
  return (
    <div className="flex min-w-0 items-center gap-3">
      <MemberAvatar person={member} size="md" dim={suspended} />
      <div className="grid min-w-0 leading-snug">
        {onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            className="focus-visible:ring-ring/50 w-fit truncate rounded-sm text-left text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3"
          >
            {member.name}
            {you && <span className="text-muted-foreground font-normal"> (you)</span>}
          </button>
        ) : (
          <span className="truncate text-sm font-medium">
            {member.name}
            {you && <span className="text-muted-foreground font-normal"> (you)</span>}
          </span>
        )}
        <span className="text-muted-foreground truncate text-[13px]">{member.email}</span>
      </div>
    </div>
  )
}

/** A dashed chip button of the toolbar: "⊕ Role", or "Role · Admin" when set. */
const CHIP =
  "border-input hover:bg-muted aria-expanded:bg-muted inline-flex h-9 items-center gap-1.5 rounded-md border border-dashed px-3 text-sm font-medium [&_svg]:size-4"

/**
 * The organization's members as a table: seats in the header
 * and Invite members
 * , a role select per row (the owner's is a badge; a member your directory suspended can't
 * change), and the invite dialog. Changes are kept here once your callback succeeds; pass new
 * `members` to replace them.
 */
export function MembersTable({
  organization,
  members,
  viewerId,
  seats,
  teams = [],
  canManage = true,
  loading = false,
  now = new Date(),
  locale,
  timeZone,
  title = "Members",
  defaultQuery = "",
  defaultRole = null,
  onFiltersChange,
  joinRequests = [],
  onReviewJoinRequests,
  pageSize = 12,
  defaultSelected = [],
  onViewProfile,
  onChangeRole,
  onAddToTeam,
  onSuspend,
  onReactivate,
  onLeaveOrganization,
  onRemove,
  onUndoRemove,
  onInvite,
  inviteView: inviteViewProp,
  defaultInviteView = "closed",
  onInviteViewChange,
  defaultInviteEmails,
  inviteDays = 7,
  onManageSeats,
  className,
}: MembersTableProps) {
  const format: DateFormat = { locale, timeZone }
  const action = useTeamsAction()
  const [changes, setChanges] = useState<Record<string, Partial<MemberRow>>>({})
  const [removed, setRemoved] = useState<readonly string[]>([])
  const [invited, setInvited] = useState(0)
  const [inviteView, setInviteView] = useControllable(
    inviteViewProp,
    defaultInviteView,
    onInviteViewChange,
  )
  const [query, setQueryState] = useState(defaultQuery)
  const [role, setRoleState] = useState<Role | null>(defaultRole)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<readonly string[]>(defaultSelected)
  const [bulkRole, setBulkRole] = useState<Role | null>(null)
  const [changing, setChanging] = useState<MemberRow | null>(null)
  const [suspending, setSuspending] = useState<MemberRow | null>(null)
  const [removing, setRemoving] = useState<readonly MemberRow[]>([])

  const rows: MemberRow[] = members
    .filter((member) => !removed.includes(member.id))
    .map((member) => ({ ...member, ...changes[member.id] }))
  const removedSeats = members.filter(
    (member) => removed.includes(member.id) && member.role !== "guest",
  ).length
  const current = seats ? seatsAfter(seats, removedSeats, invited) : null
  const onlyYou = rows.length <= 1 && !loading

  const filtered = rows.filter(
    (member) => matchesQuery(member, query) && (!role || member.role === role),
  )
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const at = Math.min(page, pages - 1)
  const shown = filtered.slice(at * pageSize, at * pageSize + pageSize)

  function setFilters(next: { query?: string; role?: Role | null }) {
    if (next.query !== undefined) setQueryState(next.query)
    if (next.role !== undefined) setRoleState(next.role)
    setPage(0)
    setSelected([])
    onFiltersChange?.({
      query: next.query ?? query,
      role: next.role === undefined ? role : next.role,
    })
  }

  const patch = (ids: readonly string[], change: (member: MemberRow) => Partial<MemberRow>) =>
    setChanges((all) => {
      const next = { ...all }
      for (const member of rows)
        if (ids.includes(member.id)) next[member.id] = { ...all[member.id], ...change(member) }
      return next
    })
  const namesFor = (ids: readonly string[]) =>
    rows.filter((member) => ids.includes(member.id)).map((member) => member.name)

  async function changeRole(memberIds: readonly string[], next: Role) {
    if (!(await action.run(() => onChangeRole({ memberIds, role: next })))) return false
    patch(memberIds, () => ({ role: next }))
    showRoleChangedToast(namesFor(memberIds), next)
    return true
  }

  async function addToTeam(memberIds: readonly string[], team: string) {
    if (!onAddToTeam) return
    if (!(await action.run(() => onAddToTeam({ memberIds, team })))) return
    patch(memberIds, (member) => ({ teams: [...(member.teams ?? []), team] }))
    showAddedToTeamToast(memberIds.length, team)
    setSelected([])
  }

  async function remove(input: RemoveMembersInput) {
    if (!onRemove) return
    const result = await onRemove(input)
    if (isTeamsError(result)) return result
    const names = namesFor(input.memberIds)
    const freed = rows.filter(
      (member) => input.memberIds.includes(member.id) && member.role !== "guest",
    ).length
    setRemoved((list) => [...list, ...input.memberIds])
    setSelected((list) => list.filter((id) => !input.memberIds.includes(id)))
    showRemovedToast(names, {
      seats: current && { ...current, used: current.used - freed },
      onUndo:
        onUndoRemove &&
        (() => {
          void action
            .run(() => onUndoRemove(input))
            .then(
              (ok) =>
                ok && setRemoved((list) => list.filter((id) => !input.memberIds.includes(id))),
            )
        }),
    })
  }

  const openInvite = () => setInviteView(current && freeSeats(current) === 0 ? "full" : "form")

  async function invite(input: InviteInput) {
    const result = await onInvite(input)
    if (isTeamsError(result)) return result
    if (input.role !== "guest") setInvited((count) => count + input.emails.length)
  }

  async function reactivate(member: MemberRow) {
    if (!onReactivate) return
    if (!(await action.run(() => onReactivate(member)))) return
    patch([member.id], () => ({ status: "active" }))
    showDoneToast(`${member.name} is active again`)
  }

  const selectable = shown.filter((member) => member.id !== viewerId && member.role !== "owner")
  const picked = rows.filter((member) => selected.includes(member.id))
  const allPicked =
    selectable.length > 0 && selectable.every((member) => selected.includes(member.id))
  const toggle = (id: string, on: boolean) =>
    setSelected((list) => (on ? [...list, id] : list.filter((item) => item !== id)))

  const bulk = canManage
  const columns =
    2 +
    Number(bulk) +
    1 +
    1 +
    1 +
    1 +
    0

  const candidates = rows.filter(
    (member) => member.status !== "suspended" && member.role !== "guest",
  )

  return (
    <div
      className={cn(
        "bg-card text-card-foreground grid min-w-0 overflow-hidden rounded-xl border shadow-sm",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 p-6 pb-4">
        <div className="grid min-w-0 gap-1.5">
          <h2 className="m-0 text-lg leading-tight font-semibold">{title}</h2>
          {current ? (
            <p className="text-muted-foreground m-0 flex flex-wrap items-center gap-x-1.5 text-[13px]">
              <SeatMeter seats={current} line />
              <span>
                ·{" "}
                {role && filtered.length > 0
                  ? `showing ${String(filtered.length)} with the ${roleLabel(role)} role`
                  : `${plural(current.used, "member")}${
                      current.pending
                        ? `, ${plural(current.pending, "pending invitation")}`
                        : `, ${String(freeSeats(current))} free`
                    }`}
              </span>
            </p>
          ) : (
            <p className="text-muted-foreground m-0 text-[13px]">
              {organization.name}
              {organization.plan && ` · ${organization.plan} plan`} ·{" "}
              {plural(rows.length, "member")}
            </p>
          )}
        </div>
        {canManage && (
          <Button type="button" variant={onlyYou ? "outline" : "default"} onClick={openInvite}>
            <UserPlusIcon />
            Invite members
          </Button>
        )}
      </div>

      {bulk && picked.length > 0 && (
        <div className="bg-muted/60 mx-6 mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border px-4 py-2.5">
          <p className="m-0 min-w-0 flex-1 truncate text-[13px]">
            <b className="font-semibold">{picked.length} selected</b>{" "}
            <span className="text-muted-foreground">{namesOf(picked)}</span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger className="border-input dark:bg-input/30 hover:bg-muted aria-expanded:bg-muted inline-flex h-8 items-center rounded-md border px-3 text-sm font-medium">
                Change role
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
                    Change {plural(picked.length, "member")} to
                  </DropdownMenuLabel>
                  {ASSIGNABLE_ROLES.map((item) => (
                    <DropdownMenuItem key={item} onClick={() => setBulkRole(item)}>
                      {roleLabel(item)}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            {onAddToTeam && teams.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger className="border-input dark:bg-input/30 hover:bg-muted aria-expanded:bg-muted inline-flex h-8 items-center rounded-md border px-3 text-sm font-medium">
                  Add to team
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
                      Add {plural(picked.length, "member")} to
                    </DropdownMenuLabel>
                    {teams.map((team) => (
                      <DropdownMenuItem
                        key={team}
                        onClick={() => {
                          void addToTeam(selected, team)
                        }}
                      >
                        {team}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {onRemove && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => setRemoving(picked)}
              >
                Remove…
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Clear selection"
              className="size-8"
              onClick={() => setSelected([])}
            >
              <XIcon />
            </Button>
          </div>
        </div>
      )}

      {!onlyYou && (
        <div className="flex flex-wrap items-center gap-2 px-6 pb-4">
          <div className="relative w-full sm:w-64">
            <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 [&_svg]:size-4">
              <SearchIcon />
            </span>
            <Input
              type="search"
              aria-label="Search members"
              placeholder="Search by name or email"
              value={query}
              onChange={(event) => setFilters({ query: event.target.value })}
              className="pl-9"
            />
          </div>
          <span className="inline-flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(CHIP, role && "rounded-r-none border-r-0 border-solid")}
              >
                {role ? (
                  <>
                    Role{" "}
                    <span className="text-muted-foreground font-normal">{roleLabel(role)}</span>
                  </>
                ) : (
                  <>
                    <PlusIcon />
                    Role
                  </>
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuGroup>
                  {(["owner", ...ASSIGNABLE_ROLES, "guest"] as const).map((item) => (
                    <DropdownMenuItem
                      key={item}
                      onClick={() => setFilters({ role: role === item ? null : item })}
                    >
                      <span className="flex-1">{roleLabel(item)}</span>
                      <span className="text-muted-foreground text-xs tabular-nums">
                        {rows.filter((member) => member.role === item).length}
                      </span>
                      <span className="grid w-4 place-items-center">
                        {role === item && (
                          <CheckIcon />
                        )}
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            {role && (
              <button
                type="button"
                aria-label="Clear the role filter"
                onClick={() => setFilters({ role: null })}
                className="border-input hover:bg-muted text-muted-foreground grid h-9 w-8 place-items-center rounded-r-md border [&_svg]:size-3.5"
              >
                <XIcon />
              </button>
            )}
          </span>
        </div>
      )}

      <ErrorText error={action.error} className="px-6 pb-3" />

      <div className="overflow-x-auto border-t">
        <Table className="min-w-[44rem]">
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              {bulk && (
                <TableHead className="h-10 w-10 pr-0 pl-4">
                  <Checkbox
                    aria-label="Select all on this page"
                    checked={allPicked}
                    disabled={selectable.length === 0}
                    onCheckedChange={(checked) =>
                      setSelected(checked === true ? selectable.map((member) => member.id) : [])
                    }
                  />
                </TableHead>
              )}
              <TableHead className="h-10 px-4 first:pl-6">Member</TableHead>
              <TableHead className="h-10 px-4">Role</TableHead>
              <TableHead className="h-10 px-4">Teams</TableHead>
              <TableHead className="h-10 px-4">Last active</TableHead>
              <TableHead className="h-10 px-4">Status</TableHead>
              <TableHead className="h-10 w-12 px-2">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? Array.from({ length: 5 }, (_, index) => (
                  <TableRow key={index} className="hover:bg-transparent">
                    <TableCell colSpan={columns} className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-8 rounded-full" />
                        <div className="grid flex-1 gap-1.5">
                          <Skeleton className="h-3.5 w-36" />
                          <Skeleton className="h-3 w-48" />
                        </div>
                        <Skeleton className="h-8 w-28" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              : shown.map((member) => {
                  const you = member.id === viewerId
                  const suspended = member.status === "suspended"
                  const checked = selected.includes(member.id)
                  return (
                    <TableRow
                      key={member.id}
                      data-state={checked ? "selected" : undefined}
                    >
                      {bulk && (
                        <TableCell className="w-10 pr-0 pl-4">
                          <Checkbox
                            aria-label={`Select ${member.name}`}
                            checked={checked}
                            disabled={you || member.role === "owner"}
                            onCheckedChange={(next) => toggle(member.id, next === true)}
                          />
                        </TableCell>
                      )}
                      <TableCell className="px-4 py-3 first:pl-6">
                        <PersonCell
                          member={member}
                          you={you}
                          onOpen={onViewProfile && (() => onViewProfile(member))}
                        />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        {member.role === "owner" || member.role === "guest" ? (
                          <RoleBadge role={member.role} />
                        ) : (
                          <RoleSelect
                            size="sm"
                            value={member.role}
                            label={`Role of ${member.name}`}
                            disabled={
                              !canManage || you || directoryLocked(member) || action.pending
                            }
                            onChange={(next) => {
                              void changeRole([member.id], next)
                            }}
                          />
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {member.teams?.length ? (
                            member.teams.map((team) => (
                              <Badge
                                key={team}
                                variant="secondary"
                                className="border-border font-medium"
                              >
                                {team}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3 whitespace-nowrap tabular-nums">
                        {member.lastActiveAt ? (
                          formatWhen(member.lastActiveAt, now, format)
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <StatusBadge status={suspended ? "suspended" : "active"} />
                      </TableCell>
                      <TableCell className="w-12 px-2 py-3 text-right">
                        <MemberMenu
                          member={member}
                          you={you}
                          teams={canManage ? teams : []}
                          onViewProfile={onViewProfile && (() => onViewProfile(member))}
                          onChangeRole={canManage ? () => setChanging(member) : undefined}
                          onAddToTeam={
                            canManage && onAddToTeam
                              ? (team) => {
                                  void addToTeam([member.id], team)
                                }
                              : undefined
                          }
                          onSuspend={
                            canManage && onSuspend ? () => setSuspending(member) : undefined
                          }
                          onReactivate={
                            canManage && onReactivate
                              ? () => {
                                  void reactivate(member)
                                }
                              : undefined
                          }
                          onRemove={canManage && onRemove ? () => setRemoving([member]) : undefined}
                          onLeave={onLeaveOrganization}
                        />
                      </TableCell>
                    </TableRow>
                  )
                })}
            {!loading && !onlyYou && filtered.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns} className="px-6 py-10 whitespace-normal">
                  <div className="mx-auto grid max-w-md justify-items-center gap-3 text-center">
                    <MemberSearchBadgePencilArt className="w-44 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
                    <h3 className="m-0 text-base font-semibold">
                      {query.trim()
                        ? `No members match “${query.trim()}”`
                        : "No members match these filters"}
                    </h3>
                    <p className="text-muted-foreground m-0 text-sm">
                      {role
                        ? query.trim()
                          ? `No one with the ${roleLabel(role)} role has that name or email.`
                          : `No one has the ${roleLabel(role)} role.`
                        : "No one has that name or email."}
                      {joinRequests.length > 0 &&
                        ` ${
                          joinRequests.length === 1
                            ? `${joinRequests[0]!.name} has`
                            : `${plural(joinRequests.length, "person", "people")} have`
                        } asked to join and ${joinRequests.length === 1 ? "is" : "are"} waiting for approval.`}
                    </p>
                    <div className="flex flex-wrap justify-center gap-2 pt-1">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setFilters({ query: "", role: null })}
                      >
                        Clear filters
                      </Button>
                      {onReviewJoinRequests && joinRequests.length > 0 && (
                        <Button type="button" variant="ghost" onClick={onReviewJoinRequests}>
                          Review join requests
                          <ArrowRightIcon />
                        </Button>
                      )}
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {onlyYou && (
        <div className="grid justify-items-center gap-3 border-t px-6 py-10 text-center">
          <FirstTeammateSeatTonalArt className="w-56 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
          <h3 className="m-0 text-base font-semibold">It’s just you here</h3>
          <p className="text-muted-foreground m-0 max-w-sm text-sm">
            Invite teammates to {organization.name} to share projects and give each person their own
            role.
          </p>
          {canManage && (
            <Button type="button" onClick={openInvite} className="mt-1">
              <UserPlusIcon />
              Invite members
            </Button>
          )}
        </div>
      )}

      {!onlyYou && filtered.length > 0 && (
        <div className="flex items-center justify-between gap-4 border-t px-6 py-3">
          <p className="text-muted-foreground m-0 text-[13px] tabular-nums">
            {at * pageSize + 1}–{Math.min(filtered.length, (at + 1) * pageSize)} of{" "}
            {filtered.length}
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={at === 0}
              onClick={() => setPage(at - 1)}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={at >= pages - 1}
              onClick={() => setPage(at + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <InviteMembersDialog
        organizationName={organization.name}
        view={inviteView}
        onViewChange={setInviteView}
        onInvite={invite}
        seats={current}
        note={
          current
            ? undefined
            : organization.plan
              ? `${organization.name} is on the ${organization.plan} plan.`
              : undefined
        }
        defaultEmails={defaultInviteEmails}
        inviteDays={inviteDays}
        now={now}
        format={format}
        onManageSeats={onManageSeats}
      />
      <ChangeRoleDialog
        member={changing}
        organizationName={organization.name}
        onOpenChange={(open) => !open && setChanging(null)}
        onSave={async (next) => {
          if (!changing) return
          const result = await onChangeRole({ memberIds: [changing.id], role: next })
          if (isTeamsError(result)) return result
          patch([changing.id], () => ({ role: next }))
          showDoneToast(`Role updated for ${changing.name}`)
        }}
      />
      <SuspendMemberDialog
        member={suspending}
        onOpenChange={(open) => !open && setSuspending(null)}
        onSuspend={async () => {
          if (!suspending || !onSuspend) return
          const result = await onSuspend(suspending)
          if (isTeamsError(result)) return result
          patch([suspending.id], () => ({ status: "suspended" }))
          showSuspendedToast(suspending.name)
        }}
      />
      <RemoveMembersDialog
        members={removing}
        organizationName={organization.name}
        candidates={candidates}
        seats={current}
        onOpenChange={(open) => !open && setRemoving([])}
        onRemove={(transferTo) =>
          remove({ memberIds: removing.map((member) => member.id), transferTo })
        }
      />
      <BulkRoleDialog
        members={picked}
        role={bulkRole}
        onOpenChange={(open) => !open && setBulkRole(null)}
        onConfirm={async (memberIds) => {
          if (!bulkRole) return
          const result = await onChangeRole({ memberIds, role: bulkRole })
          if (isTeamsError(result)) return result
          patch(memberIds, () => ({ role: bulkRole }))
          showRoleChangedToast(namesFor(memberIds), bulkRole)
          setSelected([])
        }}
      />
    </div>
  )
}
