"use client"

import { useId, useState } from "react"

import { RotateCwIcon, CheckIcon, CopyIcon, EllipsisIcon, Trash2Icon, UserPlusIcon, SearchIcon, PlusIcon, LinkIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

import { MailboxEmptyPencilArt } from "../illustrations/mailbox-empty-pencil-art"
import { RoleMenu } from "../teams-kit/role-menu"
import { useCopy } from "../teams-kit/copy-field"
import { ErrorText } from "../teams-kit/error-text"
import { formatDate, formatWhen, type DateFormat } from "../teams-kit/format"
import { daysUntil, formatRelativeDays } from "../teams-kit/format"
import { plural } from "../teams-kit/format"
import { MailAvatar, MemberAvatar } from "../teams-kit/member-avatar"
import { RoleBadge } from "../teams-kit/role-badge"
import { roleLabel } from "../teams-kit/roles"
import { SeatMeter } from "../teams-kit/seat-meter"
import { StatusBadge } from "../teams-kit/status-badge"
import { TeamsToaster } from "../teams-kit/teams-toast"
import type { DateInput, Org, Role, Seats } from "../teams-kit/types"
import { useControllable } from "../teams-kit/use-controllable"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { sentWords, splitInvitations, type InvitationRow } from "./invitations-data"
import type { Inviter } from "./invitations-data"
import { showInvitationRevokedToast, showInvitationsResentToast } from "./invitation-toasts"
import { RevokeDialog } from "./revoke-dialog"

// Copyright (c) 2026 AuthUI · invitations-list 1.0.0 · MIT License · https://authui.pro/license

export { TeamsToaster }

/** What the card shows: open invitations, the ones revoked, or accepted and revoked history. */
export type InvitationsListView = "list" | "revoked" | "history"

/** The organization's invite link, as its row says it. */
export interface InvitationsLink {
  url: string
  role: Role
  expiresAt?: DateInput | null
  uses?: number
  maxUses?: number | null
}

export interface InvitationsListProps {
  organization: Pick<Org, "name">
  /** Pending and expired invitations (expired = marked so or past `expiresAt`). */
  invitations: readonly InvitationRow[]
  /** Revokes on your backend (one, or the selected ones). Return a `TeamsError` (or throw). */
  onRevoke: (ids: string[]) => TeamsResult
  /** Undo in the "revoked" toast: restore them on your backend. Without it, no Undo. */
  onUndoRevoke?: (ids: string[]) => TeamsResult
  /** The role cell becomes a menu (Owner never). */
  onChangeRole?: (id: string, role: Role) => TeamsResult
  /** Opens your Invite members dialog. */
  onInvite?: () => void
  /** "Invite again" in the revoked list. */
  onReinvite?: (invitation: InvitationRow) => TeamsResult
  /** Sends the email again (an expired one becomes a new invitation). */
  onResend?: (ids: string[]) => TeamsResult
  /** "Undo resend" after a resend. */
  onUndoResend?: (ids: string[]) => TeamsResult
  /** Days a resent invitation lasts, for the toast (default 7). */
  resendDays?: number
  /** Invitations just resent ("finance@example.com is pending again"). */
  defaultResent?: readonly string[]
  /** Seats of the plan: pending invitations hold one each. */
  seats?: Seats
  /** Opens your billing page ("Manage seats", shown when no seats are left). */
  onManageSeats?: () => void
  /** People who send invitations, for their avatars (by name). */
  inviters?: readonly Inviter[]
  /** The viewer's name: their invitations say "You" / "by you". */
  you?: string
  link?: InvitationsLink | null
  /** Revoked invitations to list (the revoked view and history). */
  revoked?: readonly InvitationRow[]
  /** Accepted invitations (history); with `revoked`, adds "Accepted · N · Revoked · N". */
  accepted?: readonly InvitationRow[]
  defaultSelected?: readonly string[]
  defaultQuery?: string
  defaultRoleFilter?: Role | null
  /** Invitations whose Revoke confirm is open (controlled); `null` = closed. */
  revoking?: readonly string[] | null
  defaultRevoking?: readonly string[] | null
  onRevokingChange?: (ids: readonly string[] | null) => void
  view?: InvitationsListView
  defaultView?: InvitationsListView
  onViewChange?: (view: InvitationsListView) => void
  title?: string
  description?: string
  now?: DateInput
  locale?: string
  timeZone?: string
  className?: string
}

const ICON_BUTTON =
  "text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 aria-expanded:bg-accent grid size-8 flex-none place-items-center rounded-md outline-none focus-visible:ring-3 disabled:opacity-50 [&_svg]:size-4"

/**
 * "Invitations": pending invitations in a table
 * (search and a role filter)
 * , each with its role (a menu when `onChangeRole` is given), status
 * , expiry
 * and actions; Revoke… asks first and the toast offers Undo
 * ; expired ones are listed apart
 * . With none pending, an empty state invites people. The block keeps the UI state; your
 * backend saves (refresh `invitations` after each call).
 */
export function InvitationsList({
  organization,
  invitations,
  onRevoke,
  onUndoRevoke,
  onChangeRole,
  onInvite,
  onReinvite,
  onResend,
  onUndoResend,
  resendDays = 7,
  defaultResent = [],
  seats,
  onManageSeats,
  inviters = [],
  you,
  link,
  revoked = [],
  accepted,
  defaultSelected = [],
  defaultQuery = "",
  defaultRoleFilter = null,
  revoking: revokingProp,
  defaultRevoking = null,
  onRevokingChange,
  view: viewProp,
  defaultView = "list",
  onViewChange,
  title = "Invitations",
  description,
  now: nowProp,
  locale,
  timeZone,
  className,
}: InvitationsListProps) {
  const id = useId()
  const [clock] = useState(() => Date.now())
  const now = nowProp ?? clock
  const format: DateFormat = { locale, timeZone }
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [revoking, setRevoking] = useControllable(revokingProp, defaultRevoking, onRevokingChange)
  const [gone, setGone] = useState<readonly string[]>([])
  const [justRevoked, setJustRevoked] = useState<readonly InvitationRow[]>([])
  const [selected, setSelected] = useState<readonly string[]>(defaultSelected)
  const [query, setQuery] = useState(defaultQuery)
  const [roleFilter, setRoleFilter] = useState<Role | null>(defaultRoleFilter)
  const [resent, setResent] = useState<readonly string[]>(defaultResent)
  const { copy } = useCopy()
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const action = useTeamsAction()

  const live = invitations.filter((row) => !gone.includes(row.id))
  const split = splitInvitations(live, now)
  const allPending = split.pending
  const allExpired = split.expired
  const needle = query.trim().toLowerCase()
  const matches = (row: InvitationRow) =>
    (!needle || row.email.toLowerCase().includes(needle)) &&
    (!roleFilter || row.role === roleFilter)
  const pending = allPending.filter(matches)
  const expiredRows = allExpired.filter(matches)
  const rowsOf = (ids: readonly string[]) => live.filter((row) => ids.includes(row.id))
  const revokedList = [...justRevoked, ...revoked]
  const full = seats ? seats.used + (seats.pending ?? 0) >= seats.total : false
  const empty = allPending.length === 0
  const visible = [...pending, ...expiredRows].map((row) => row.id)
  const allChecked = visible.length > 0 && visible.every((rowId) => selected.includes(rowId))
  const resentRows = rowsOf(resent)
  const inviterOf = (name: string) => inviters.find((person) => person.name === name) ?? { name }

  function copyLink(key: string, url: string) {
    void copy(url).then((ok) => {
      if (!ok) return
      setCopiedId(key)
      setTimeout(() => setCopiedId((current) => (current === key ? null : current)), 1500)
    })
  }

  async function revoke(ids: readonly string[]) {
    const rows = rowsOf(ids)
    if (!(await action.run(() => onRevoke([...ids])))) return
    setGone((list) => [...list, ...ids])
    setJustRevoked((list) => [
      ...rows.map((row) => ({
        ...row,
        status: "revoked" as const,
        revokedAt: now,
        revokedBy: you ?? "you",
      })),
      ...list,
    ])
    setSelected((list) => list.filter((rowId) => !ids.includes(rowId)))
    setRevoking(null)
    const held = rows.filter((row) => row.status === "pending" && row.role !== "guest").length
    showInvitationRevokedToast(
      rows.map((row) => row.email),
      {
        seats: seats && { ...seats, pending: Math.max(0, (seats.pending ?? 0) - held) },
        onUndo:
          onUndoRevoke &&
          (() => {
            void action
              .run(() => onUndoRevoke([...ids]))
              .then((ok) => {
                if (!ok) return
                setGone((list) => list.filter((rowId) => !ids.includes(rowId)))
                setJustRevoked((list) => list.filter((row) => !ids.includes(row.id)))
              })
          }),
      },
    )
  }

  async function resend(ids: readonly string[]) {
    if (!onResend) return
    const rows = rowsOf(ids)
    if (!(await action.run(() => onResend([...ids])))) return
    setResent(ids)
    setSelected([])
    showInvitationsResentToast(
      rows.map((row) => row.email),
      { expiresOn: formatDate(new Date(now).getTime() + resendDays * 86_400_000, format) },
    )
  }

  const revokeTargets = revoking ? rowsOf(revoking) : []
  const dialog = (
    <RevokeDialog
      emails={revokeTargets.map((row) => row.email)}
      open={revokeTargets.length > 0}
      onOpenChange={(open) => {
        if (!open) {
          setRevoking(null)
          action.setError(null)
        }
      }}
      onConfirm={() => void revoke(revokeTargets.map((row) => row.id))}
      seatsAfter={
        seats && {
          ...seats,
          pending: Math.max(
            0,
            (seats.pending ?? 0) -
              revokeTargets.filter((row) => row.role !== "guest" && allPending.includes(row))
                .length,
          ),
        }
      }
      pending={action.pending}
      error={action.error}
    />
  )

  const card = cn(
    "bg-card text-card-foreground w-full overflow-hidden rounded-xl border text-sm shadow-sm",
    className,
  )
  const person = (row: InvitationRow) =>
    row.person ? <MemberAvatar person={row.person} size="md" /> : <MailAvatar size="md" />

  if (view === "revoked" || view === "history") {
    const history = view === "history"
    const list = (rows: readonly InvitationRow[], kind: "accepted" | "revoked") =>
      rows.length === 0 ? (
        <p className="text-muted-foreground m-0 rounded-lg border border-dashed p-3 text-[13px]">
          Nothing revoked yet. Revoked invitations show up here.
        </p>
      ) : (
        <ul className="m-0 grid list-none gap-1 p-0">
          {rows.map((row) => (
            <li key={row.id} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 py-2">
              {person(row)}
              <div className="grid min-w-0 flex-1 leading-snug">
                <span className="truncate font-medium">
                  {kind === "accepted" && row.person ? row.person.name : row.email}
                </span>
                <span className="text-muted-foreground truncate text-[13px]">
                  {kind === "accepted"
                    ? `${row.email} · ${roleLabel(row.role)}`
                    : [
                        row.revokedBy &&
                          `Revoked by ${row.revokedBy === you || row.revokedBy === "you" ? "you" : row.revokedBy}`,
                        row.revokedAt !== undefined && formatWhen(row.revokedAt, now, format),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                </span>
              </div>
              {kind === "accepted" ? (
                <StatusBadge tone="on">
                  Accepted{row.acceptedAt !== undefined && ` ${formatDate(row.acceptedAt, format)}`}
                </StatusBadge>
              ) : (
                <>
                  <StatusBadge status="revoked" />
                  {onReinvite && !history && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={action.pending}
                      onClick={() => void action.run(() => onReinvite(row))}
                    >
                      Invite again
                    </Button>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )
    return (
      <section aria-labelledby={`${id}-title`} className={card}>
        <div className="grid gap-5 p-6">
          <div className="grid gap-1.5">
            <h3 id={`${id}-title`} className="m-0 text-base font-semibold">
              {history ? "Invitation history" : "Revoked invitations"}
            </h3>
            <p className="text-muted-foreground m-0">
              {history
                ? "Accepted and revoked invitations."
                : "Revoked links stop working right away. You can invite the person again."}
            </p>
          </div>
          {history && (
            <div className="grid gap-1">
              <p className="text-muted-foreground m-0 text-[13px] font-medium">Accepted</p>
              {list(accepted ?? [], "accepted")}
            </div>
          )}
          <div className="grid gap-1">
            {history && (
              <p className="text-muted-foreground m-0 text-[13px] font-medium">Revoked</p>
            )}
            {list(revokedList, "revoked")}
          </div>
          <ErrorText error={action.error} />
          <div className="flex justify-end">
            <Button type="button" variant="outline" onClick={() => setView("list")}>
              {history ? "Back to open invitations" : "Back to invitations"}
            </Button>
          </div>
        </div>
      </section>
    )
  }

  const columns =
    4 +
    1 +
    1 +
    1 +
    0

  const row = (invitation: InvitationRow, isExpired: boolean) => (
    <TableRow
      key={invitation.id}
      data-state={selected.includes(invitation.id) ? "selected" : undefined}
    >
      <TableCell className="w-10">
        <Checkbox
          aria-label={`Select ${invitation.email}`}
          checked={selected.includes(invitation.id)}
          onCheckedChange={(checked) =>
            setSelected((list) =>
              checked === true
                ? [...list, invitation.id]
                : list.filter((rowId) => rowId !== invitation.id),
            )
          }
        />
      </TableCell>
      <TableCell>
        <div className="flex min-w-0 items-center gap-3">
          {person(invitation)}
          <div className="grid min-w-0 leading-snug">
            <span className="truncate font-medium">{invitation.email}</span>
            <span className="text-muted-foreground truncate text-[13px]">
              {[invitation.teams?.[0] ?? "No team", sentWords(invitation, now, format)]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </div>
        </div>
      </TableCell>
      <TableCell>
        {onChangeRole && !isExpired ? (
          <RoleMenu
            size="badge"
            label={`Role for ${invitation.email}`}
            ariaLabel={`Role for ${invitation.email}`}
            value={invitation.role}
            roles={["admin", "member", "billing", "viewer"]}
            disabled={action.pending}
            onChange={(next) => {
              if (next !== invitation.role) void action.run(() => onChangeRole(invitation.id, next))
            }}
          />
        ) : (
          <RoleBadge role={invitation.role} />
        )}
      </TableCell>
      <TableCell>
        {invitation.invitedBy && (
          <span className="flex min-w-0 items-center gap-2">
            <MemberAvatar person={inviterOf(invitation.invitedBy)} size="sm" />
            <span className="truncate">
              {invitation.invitedBy === you ? "You" : invitation.invitedBy}
            </span>
          </span>
        )}
      </TableCell>
      <TableCell>
        <StatusBadge status={isExpired ? "expired" : "pending"} />
      </TableCell>
      <TableCell className="whitespace-nowrap">
        {invitation.expiresAt !== undefined && (
          <div className="grid leading-snug">
            <span className="tabular-nums">{formatDate(invitation.expiresAt, format)}</span>
            {!isExpired && (
              <span
                className={cn(
                  "text-[13px]",
                  daysUntil(invitation.expiresAt, now) <= 2
                    ? "text-amber-800 dark:text-amber-300"
                    : "text-muted-foreground",
                )}
              >
                {formatRelativeDays(invitation.expiresAt, now)}
              </span>
            )}
          </div>
        )}
      </TableCell>
      <TableCell className="w-px">
        <div className="flex items-center justify-end gap-1">
          {isExpired && onResend && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={action.pending}
              onClick={() => void resend([invitation.id])}
            >
              <RotateCwIcon />
              Resend
            </Button>
          )}
          {!isExpired && invitation.link && (
            <button
              type="button"
              aria-label={`Copy invite link for ${invitation.email}`}
              title="Copy invite link"
              className={ICON_BUTTON}
              onClick={() => copyLink(invitation.id, invitation.link!)}
            >
              {copiedId === invitation.id ? (
                <CheckIcon />
              ) : (
                <CopyIcon />
              )}
            </button>
          )}
          {!isExpired && onResend && (
            <button
              type="button"
              aria-label={`Resend the invitation to ${invitation.email}`}
              title="Resend"
              disabled={action.pending}
              className={ICON_BUTTON}
              onClick={() => void resend([invitation.id])}
            >
              <RotateCwIcon />
            </button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Actions for ${invitation.email}`}
              className={ICON_BUTTON}
            >
              <EllipsisIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuGroup>
                {!isExpired && invitation.link && (
                  <DropdownMenuItem onClick={() => copyLink(invitation.id, invitation.link!)}>
                    <CopyIcon />
                    Copy invite link
                  </DropdownMenuItem>
                )}
                {onResend && (
                  <DropdownMenuItem
                    disabled={action.pending}
                    onClick={() => void resend([invitation.id])}
                  >
                    <RotateCwIcon />
                    Resend
                  </DropdownMenuItem>
                )}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => {
                  action.setError(null)
                  setRevoking([invitation.id])
                }}
              >
                <Trash2Icon />
                Revoke…
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </TableRow>
  )

  const header = (
    <TableHeader className="bg-muted/50">
      <TableRow className="hover:bg-transparent">
        <TableHead className="w-10">
          <Checkbox
            aria-label="Select all invitations"
            checked={allChecked}
            disabled={visible.length === 0}
            onCheckedChange={(checked) => setSelected(checked === true ? visible : [])}
          />
        </TableHead>
        <TableHead>Email</TableHead>
        <TableHead>Role</TableHead>
        <TableHead>Invited by</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Expires</TableHead>
        <TableHead>
          <span className="sr-only">Actions</span>
        </TableHead>
      </TableRow>
    </TableHeader>
  )

  return (
    <section aria-labelledby={`${id}-title`} className={card}>
      <div className="grid gap-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="grid min-w-0 gap-1.5">
            <h3 id={`${id}-title`} className="m-0 text-base font-semibold">
              {title}
            </h3>
            <p className="text-muted-foreground m-0">
              {resentRows.length > 0
                ? `${resentRows.map((item) => item.email).join(", ")} ${
                    resentRows.length === 1 ? "is" : "are"
                  } pending again and ${resentRows.length === 1 ? "holds a seat" : "hold seats"}.`
                : (description ??
                  `People you invited to ${organization.name} who haven’t joined yet.`)}
            </p>
            {seats && (
              <div className="text-muted-foreground flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px]">
                <SeatMeter seats={seats} line />
                <span>
                  ·{" "}
                  {seats.pending
                    ? `${plural(seats.used, "member")}, ${plural(seats.pending, "pending invitation")}`
                    : `${String(Math.max(0, seats.total - seats.used))} free`}
                </span>
                {full && <span>· No seats left</span>}
                {full && onManageSeats && (
                  <button
                    type="button"
                    onClick={onManageSeats}
                    className="text-foreground font-medium underline underline-offset-4"
                  >
                    Manage seats
                  </button>
                )}
              </div>
            )}
          </div>
          {onInvite && (
            <Button type="button" variant={empty ? "outline" : "default"} onClick={onInvite}>
              <UserPlusIcon />
              Invite members
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
            <Input
              type="search"
              aria-label="Search invitations by email"
              placeholder="Search email…"
              value={query}
              disabled={empty && allExpired.length === 0}
              onChange={(event) => setQuery(event.target.value)}
              className="pl-8"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={empty && allExpired.length === 0}
              className="border-input text-foreground hover:bg-accent focus-visible:ring-ring/50 inline-flex h-9 items-center gap-1.5 rounded-md border border-dashed px-3 text-[13px] font-medium outline-none focus-visible:ring-3 disabled:opacity-50 [&_svg]:size-4"
            >
              {roleFilter ? (
                <>Role: {roleLabel(roleFilter)}</>
              ) : (
                <>
                  <PlusIcon />
                  Role
                </>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Role</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setRoleFilter(null)} className="gap-3">
                  <span className="flex-1">All roles</span>
                  {!roleFilter && (
                    <CheckIcon />
                  )}
                </DropdownMenuItem>
                {[...new Set([...allPending, ...allExpired].map((item) => item.role))].map(
                  (role) => (
                    <DropdownMenuItem
                      key={role}
                      onClick={() => setRoleFilter(role)}
                      className="gap-3"
                    >
                      <span className="flex-1">{roleLabel(role)}</span>
                      <span className="text-muted-foreground text-xs tabular-nums">
                        {[...allPending, ...allExpired].filter((item) => item.role === role).length}
                      </span>
                    </DropdownMenuItem>
                  ),
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {link && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg border px-4 py-3">
            <span className="bg-muted text-muted-foreground grid size-8 flex-none place-items-center rounded-full [&_svg]:size-4">
              <LinkIcon />
            </span>
            <div className="grid min-w-0 flex-1 leading-snug">
              <span className="font-medium">Invite link</span>
              <span className="text-muted-foreground text-[13px]">
                {[
                  roleLabel(link.role),
                  link.expiresAt ? `expires ${formatDate(link.expiresAt, format)}` : "",
                  link.maxUses ? `${String(link.uses ?? 0)} of ${String(link.maxUses)} used` : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
            <Button type="button" variant="outline" onClick={() => copyLink("link", link.url)}>
              {copiedId === "link" ? (
                <CheckIcon />
              ) : (
                <CopyIcon />
              )}
              {copiedId === "link" ? "Copied" : "Copy"}
            </Button>
          </div>
        )}
        {selected.length > 0 && (
          <div className="bg-muted/50 flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2">
            <span className="mr-auto font-medium">{selected.length} selected</span>
            {onResend && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={action.pending}
                onClick={() => void resend(selected)}
              >
                <RotateCwIcon />
                Resend
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={action.pending}
              className="text-red-700 dark:text-red-400"
              onClick={() => {
                action.setError(null)
                setRevoking(selected)
              }}
            >
              Revoke…
            </Button>
          </div>
        )}
        {empty && (
          <div className="grid justify-items-center gap-2 px-4 py-6 text-center">
            <MailboxEmptyPencilArt className="mb-2 w-52 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
            <p className="m-0 text-base font-semibold">No pending invitations</p>
            <p className="text-muted-foreground m-0">
              Invite people by email and they’ll wait here until they accept.
            </p>
            {seats && <SeatMeter seats={seats} line />}
            {onInvite && (
              <Button type="button" className="mt-2" onClick={onInvite}>
                <UserPlusIcon />
                Invite members
              </Button>
            )}
          </div>
        )}
        {(!empty || expiredRows.length > 0) && (
          <div className="-mx-6 overflow-x-auto px-6">
            <Table className="min-w-[44rem]">
              {header}
              <TableBody>
                {pending.map((invitation) => row(invitation, false))}
                {!empty && pending.length === 0 && (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={columns} className="text-muted-foreground py-6 text-center">
                      No invitations match.
                    </TableCell>
                  </TableRow>
                )}
                {expiredRows.length > 0 && (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={columns}
                      className="text-muted-foreground pt-5 text-[13px] font-medium"
                    >
                      Expired · {expiredRows.length}
                    </TableCell>
                  </TableRow>
                )}
                {expiredRows.map((invitation) => row(invitation, true))}
              </TableBody>
            </Table>
          </div>
        )}
        <ErrorText error={action.error} />
        {(accepted ||
          revokedList.length > 0 ||
          (resentRows.length > 0 && onUndoResend) ||
          false) && (
          <div className="flex flex-wrap items-center gap-2">
            {accepted ? (
              <Button
                type="button"
                variant="link"
                className="text-foreground h-auto px-0 text-[13px] underline underline-offset-4"
                onClick={() => setView("history")}
              >
                Accepted · {accepted.length} · Revoked · {revokedList.length}
              </Button>
            ) : (
              revokedList.length > 0 && (
                <Button
                  type="button"
                  variant="link"
                  className="text-foreground h-auto px-0 text-[13px] underline underline-offset-4"
                  onClick={() => setView("revoked")}
                >
                  Revoked · {revokedList.length}
                </Button>
              )
            )}
            {resentRows.length > 0 && onUndoResend && (
              <Button
                type="button"
                variant="outline"
                disabled={action.pending}
                className="ml-auto"
                onClick={() =>
                  void action
                    .run(() => onUndoResend(resentRows.map((item) => item.id)))
                    .then((ok) => {
                      if (ok) setResent([])
                    })
                }
              >
                Undo resend
              </Button>
            )}
          </div>
        )}
      </div>
      {dialog}
    </section>
  )
}
