"use client"

import { useId, useState, type ReactNode } from "react"

import { Loader2Icon, ClipboardIcon, TriangleAlertIcon, XIcon, ClockIcon, CheckIcon, LinkIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

import { InviteEnvelopeTicketInkArt } from "../illustrations/invite-envelope-ticket-ink-art"
import { SeatsFullBadgesInkArt } from "../illustrations/seats-full-badges-ink-art"
import { CopyField, useCopy } from "../teams-kit/copy-field"
import { ErrorText } from "../teams-kit/error-text"
import { formatDate, type DateFormat } from "../teams-kit/format"
import { MailAvatar, MemberAvatar } from "../teams-kit/member-avatar"
import { ROLES } from "../teams-kit/roles"
import { SeatMeter } from "../teams-kit/seat-meter"
import { isTeamsError } from "../teams-kit/teams-error"
import { TeamsToaster } from "../teams-kit/teams-toast"
import type { DateInput, Org, Role, Seats } from "../teams-kit/types"
import { useControllable } from "../teams-kit/use-controllable"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { EmailChips } from "./email-chips"
import {
  addressesNote,
  checkAddresses,
  freeSeats,
  sendLabel,
  type InviteInput,
  type InviteMember,
  type InviteOutcome,
  type InviteRecipient,
  type InviteResult,
  type KnownPerson,
  type PendingInvite,
} from "./invite-members-data"
import type { InviteTeam } from "./invite-members-data"
import { InviteResults } from "./invite-results"
import { showInvitationResentToast, showInvitationsSentToast } from "./invite-toasts"
import { PasteReview } from "./paste-review"
import { splitAddresses } from "./invite-members-data"
import { RoleMenu } from "../teams-kit/role-menu"
import { TeamMenu } from "./team-menu"

// Copyright (c) 2026 AuthUI · invite-members 1.0.0 · MIT License · https://authui.pro/license

export { TeamsToaster }

/** What the dialog shows: the form, the pasted list, "Invitation sent", "1 of 2 sent". */
export type InviteMembersView = "form" | "paste" | "sent" | "partial"

export interface InviteMembersProps {
  organization: Pick<Org, "name">
  /**
   * Sends the invitations on your backend. Return `{ failed }` for addresses that couldn't be
   * invited (the dialog shows "1 of 2 sent" with Try again), or a `TeamsError` (or throw) to keep
   * the form with the error, e.g. `no_seats`.
   */
  onInvite: (input: InviteInput) => TeamsResult<InviteOutcome | void>
  /** After a send, with who was invited. */
  onInvited?: (sent: InviteRecipient[]) => void
  /** "summary" (default): the dialog says what was sent; "toast": it closes with a toast. */
  afterSend?: "summary" | "toast"
  /** People already in the organization ("· member"). */
  members?: readonly InviteMember[]
  /** Pending invitations ("· invited"). */
  invitations?: readonly PendingInvite[]
  /** Accounts you know, for the avatar of a new address. */
  people?: readonly KnownPerson[]
  /** Seats of the plan (pending invitations included): when none are left, only guests go. */
  seats?: Seats
  /** Opens your billing page ("Manage seats"). */
  onManageSeats?: () => void
  defaultEmails?: readonly string[]
  /** The role for everyone; default Member (Guest when no seats are left). */
  defaultRole?: Role
  /** Roles some addresses get instead of the shared one. */
  defaultRoles?: Readonly<Record<string, Role>>
  /** Resend in an "invited" chip: sends the pending invitation again. */
  onResend?: (email: string) => TeamsResult
  /** Teams the invited people can join right away. */
  teams?: readonly InviteTeam[]
  defaultTeamIds?: readonly string[]
  defaultMessage?: string
  /** Days an invitation lasts (default 7): "expires in 7 days, on Dec 6, 2026". */
  expiresInDays?: number
  /** The current time (default the clock). */
  now?: DateInput
  locale?: string
  timeZone?: string
  defaultPasteText?: string
  /** The organization's invite link ("Copy invite link"). */
  inviteLink?: string
  /** The last send, to open on "sent" or "partial". */
  defaultResult?: InviteResult | null
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  view?: InviteMembersView
  defaultView?: InviteMembersView
  onViewChange?: (view: InviteMembersView) => void
}

/**
 * "Invite members to Example Inc.": addresses become chips that flag members, pending
 * invitations and duplicates; one role for everyone (never Owner)
 * or one per person
 * ; `onInvite` sends them and the dialog says what happened. When no seats are left (pending
 * invitations hold one each) only guests can be invited. Controlled or not (`open`, `view`).
 */
export function InviteMembers({
  organization,
  onInvite,
  onInvited,
  afterSend = "summary",
  members = [],
  invitations = [],
  people = [],
  seats,
  onManageSeats,
  defaultEmails = [],
  defaultRole,
  defaultRoles = {},
  onResend,
  teams = [],
  defaultTeamIds = [],
  defaultMessage = "",
  expiresInDays = 7,
  now,
  locale,
  timeZone,
  defaultPasteText = "",
  inviteLink,
  defaultResult = null,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  view: viewProp,
  defaultView = "form",
  onViewChange,
}: InviteMembersProps) {
  const id = useId()
  const free = freeSeats(seats)
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [emails, setEmails] = useState<readonly string[]>(defaultEmails)
  const [role, setRole] = useState<Role>(defaultRole ?? (free === 0 ? "guest" : "member"))
  const [roles, setRoles] = useState<Readonly<Record<string, Role>>>(defaultRoles)
  const [teamIds, setTeamIds] = useState<readonly string[]>(defaultTeamIds)
  const [message, setMessage] = useState(defaultMessage)
  const [pasteText, setPasteText] = useState(defaultPasteText)
  const [result, setResult] = useState<InviteResult | null>(defaultResult)
  const [resending, setResending] = useState<string | null>(null)
  const { copied, copy } = useCopy()
  const action = useTeamsAction()
  const format: DateFormat = { locale, timeZone }
  const [clock] = useState(() => Date.now())
  const expiresOn = formatDate(
    new Date(now ?? clock).getTime() + expiresInDays * 86_400_000,
    format,
  )

  const lists = { members, invitations, people }
  const addresses = checkAddresses(emails, lists)
  const roleOf = (email: string): Role => roles[email] ?? role
  const recipients = (list = addresses): InviteRecipient[] =>
    list
      .filter((address) => address.status === "new")
      .map((address) => ({ email: address.email, role: roleOf(address.email) }))
  const ready = recipients()
  const needSeats = (list: readonly InviteRecipient[]) =>
    list.filter((recipient) => recipient.role !== "guest").length
  const fits = (list: readonly InviteRecipient[]) => needSeats(list) <= free
  const note = addressesNote(
    addresses,
    format,
  )
  const personOf = (email: string): KnownPerson | undefined => {
    const key = email.toLowerCase()
    return [...people, ...members].find((person) => person.email.toLowerCase() === key)
  }
  const pasted = checkAddresses(splitAddresses(pasteText), lists)
  const pastedReady = recipients(pasted)
  const teamNames = teams.filter((team) => teamIds.includes(team.id)).map((team) => team.name)

  function close() {
    setOpen(false)
    action.setError(null)
  }

  async function send(list: InviteRecipient[]) {
    const input: InviteInput = { recipients: list }
    if (teamIds.length) input.teamIds = [...teamIds]
    if (message.trim()) input.message = message.trim()
    const box: { outcome?: InviteOutcome | void } = {}
    const ok = await action.run(async () => {
      const outcome = await onInvite(input)
      if (isTeamsError(outcome)) return outcome
      box.outcome = outcome
    })
    if (!ok) return
    const failedEmails = new Set((box.outcome?.failed ?? []).map((failure) => failure.email))
    const sent = list.filter((recipient) => !failedEmails.has(recipient.email))
    const failed = (box.outcome?.failed ?? []).map((failure) => ({
      ...failure,
      role: list.find((recipient) => recipient.email === failure.email)?.role,
    }))
    setEmails([])
    setPasteText("")
    onInvited?.(sent)
    if (!failed.length && afterSend === "toast") {
      close()
      showInvitationsSentToast(
        sent.map((recipient) => recipient.email),
        {
          seats: seats && { ...seats, pending: (seats.pending ?? 0) + needSeats(sent) },
        },
      )
      return
    }
    setResult({
      sent,
      failed,
      teamNames,
    })
    setView(failed.length ? "partial" : "sent")
  }

  async function resend(email: string) {
    if (!onResend) return
    setResending(email)
    const ok = await action.run(() => onResend(email))
    setResending(null)
    if (!ok) return
    setEmails((list) => list.filter((other) => other.toLowerCase() !== email.toLowerCase()))
    showInvitationResentToast(email)
  }

  const spinner = action.pending && (
    <Loader2Icon className="animate-spin" />
  )
  const manageSeats = onManageSeats && (
    <button
      type="button"
      onClick={onManageSeats}
      className="text-foreground font-medium underline underline-offset-4"
    >
      Manage seats
    </button>
  )

  let body: ReactNode
  if ((view === "sent" || view === "partial") && result)
    body = (
      <InviteResults
        result={result}
        organizationName={organization.name}
        expiresOn={expiresOn}
        personOf={personOf}
        seats={seats && <SeatMeter seats={seats} action={manageSeats} />}
        link={inviteLink && <CopyField label="Invite link" value={inviteLink} stack />}
        onInviteMore={() => {
          action.setError(null)
          setView("form")
        }}
        onDone={close}
        onRetry={() =>
          void send(
            result.failed.map((failure) => ({
              email: failure.email,
              role: failure.role ?? role,
            })),
          )
        }
        pending={action.pending}
        error={action.error}
      />
    )
  else if (view === "paste")
    body = (
      <>
        <DialogHeader className="text-left">
          <DialogTitle className="text-lg font-semibold">Paste a list</DialogTitle>
          <DialogDescription>We split it by commas, spaces and new lines.</DialogDescription>
        </DialogHeader>
        <PasteReview
          id={`${id}-paste`}
          text={pasteText}
          onTextChange={setPasteText}
          addresses={pasted}
          roleOf={roleOf}
          onRoleChange={(email, next) => setRoles((map) => ({ ...map, [email]: next }))}
          onResend={onResend && ((email) => void resend(email))}
          resending={resending}
          disabled={action.pending}
          format={format}
        />
        {!fits(pastedReady) && (
          <p className="m-0 text-[13px] text-amber-800 dark:text-amber-300">
            {free === 0 ? "No seats left" : `Only ${String(free)} of them can take a seat`}. Guests
            don’t take a seat.
          </p>
        )}
        <ErrorText error={action.error} />
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={action.pending}
            onClick={() => setView("form")}
          >
            Back
          </Button>
          <Button
            type="button"
            disabled={!pastedReady.length || !fits(pastedReady) || action.pending}
            onClick={() => void send(pastedReady)}
          >
            {spinner}
            {sendLabel(pastedReady.length, "invitation")}
          </Button>
        </DialogFooter>
      </>
    )
  else
    body = (
      <>
        {free === 0 ? (
          <SeatsFullBadgesInkArt className="w-44 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
        ) : (
          <InviteEnvelopeTicketInkArt className="w-44 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
        )}
        <DialogHeader className="text-left">
          <DialogTitle className="text-lg font-semibold">
            Invite members to {organization.name}
          </DialogTitle>
          <DialogDescription>
            {free === 0 && seats
              ? `All ${String(seats.total)} seats are taken, including pending invitations.`
              : "They get an email with a link to join. Separate addresses with commas or spaces."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid min-w-0 gap-2">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor={`${id}-emails`} className="text-sm font-medium">
              Email addresses
            </label>
            <Button
              type="button"
              variant="link"
              className="text-foreground h-auto gap-1.5 px-0 text-[13px] underline underline-offset-4"
              onClick={() => setView("paste")}
            >
              <ClipboardIcon />
              Paste a list
            </Button>
          </div>
          <EmailChips
            id={`${id}-emails`}
            addresses={addresses}
            onAdd={(added) => setEmails((list) => [...list, ...added])}
            onRemove={(index) => setEmails((list) => list.filter((_, at) => at !== index))}
            onResend={onResend && ((email) => void resend(email))}
            resending={resending}
            disabled={action.pending}
            describedBy={note ? `${id}-note` : undefined}
          />
          {note && (
            <p id={`${id}-note`} className="text-muted-foreground m-0 text-[13px]">
              {note}
            </p>
          )}
        </div>
        {free === 0 && seats && (
          <div
            role="note"
            className="flex items-start gap-2 rounded-lg border border-amber-600/30 bg-amber-50 p-3 text-[13px] text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200 [&>svg]:mt-px [&>svg]:size-4 [&>svg]:flex-none"
          >
            <TriangleAlertIcon />
            <p className="m-0">
              <b className="font-medium">
                No seats left: {seats.total} of {seats.total} used.
              </b>{" "}
              Remove someone or add seats. Guests don’t take a seat, so you can still invite a
              guest.
            </p>
          </div>
        )}
        <div className="grid gap-2">
          <label htmlFor={`${id}-role`} className="text-sm font-medium">
            Role
          </label>
          <RoleMenu id={`${id}-role`} value={role} onChange={setRole} disabled={action.pending} />
          <p className="text-muted-foreground m-0 text-[13px]">{ROLES[role].description}.</p>
        </div>
        {ready.length > 0 && (
          <div className="grid gap-2">
            <p className="m-0 text-sm font-medium">Role for each person</p>
            <ul className="m-0 list-none divide-y rounded-lg border p-0">
              {ready.map((recipient) => {
                const person = personOf(recipient.email)
                return (
                  <li key={recipient.email} className="flex items-center gap-3 px-3 py-2">
                    {person ? <MemberAvatar person={person} size="sm" /> : <MailAvatar size="sm" />}
                    <span className="min-w-0 flex-1 truncate text-sm">{recipient.email}</span>
                    <RoleMenu
                      size="sm"
                      ariaLabel={`Role for ${recipient.email}`}
                      label={`Role for ${recipient.email}`}
                      value={recipient.role}
                      onChange={(next) => setRoles((map) => ({ ...map, [recipient.email]: next }))}
                      disabled={action.pending}
                      align="end"
                      className="w-28"
                    />
                  </li>
                )
              })}
            </ul>
          </div>
        )}
        {teams.length > 0 && (
          <div className="grid gap-2">
            <span id={`${id}-teams`} className="text-sm font-medium">
              Add to teams
            </span>
            <div
              role="group"
              aria-labelledby={`${id}-teams`}
              className="border-input dark:bg-input/30 flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border px-1.5 py-1.5 shadow-xs"
            >
              {teams
                .filter((team) => teamIds.includes(team.id))
                .map((team) => (
                  <span
                    key={team.id}
                    className="bg-muted inline-flex h-6 items-center gap-1 rounded-md pr-0.5 pl-2 text-[13px]"
                  >
                    {team.name}
                    <button
                      type="button"
                      aria-label={`Remove ${team.name}`}
                      disabled={action.pending}
                      onClick={() => setTeamIds((ids) => ids.filter((other) => other !== team.id))}
                      className="grid size-5 place-items-center rounded-sm opacity-70 hover:opacity-100 [&_svg]:size-3"
                    >
                      <XIcon />
                    </button>
                  </span>
                ))}
              <TeamMenu
                teams={teams}
                selected={teamIds}
                onChange={setTeamIds}
                disabled={action.pending}
                triggerClassName="text-muted-foreground hover:text-foreground h-6 rounded-sm px-1.5 text-sm"
              >
                Add team…
              </TeamMenu>
            </div>
          </div>
        )}
        <div className="grid gap-2">
          <label htmlFor={`${id}-message`} className="text-sm font-medium">
            Personal message <span className="text-muted-foreground font-normal">(optional)</span>
          </label>
          <Textarea
            id={`${id}-message`}
            value={message}
            disabled={action.pending}
            rows={2}
            placeholder="Add a note to the email"
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>
        {seats && <SeatMeter seats={seats} action={manageSeats} />}
        <p className="text-muted-foreground m-0 flex items-center gap-1.5 text-[13px]">
          <ClockIcon className="size-4 flex-none" />
          The invitation expires in {expiresInDays} days, on {expiresOn}.
        </p>
        <ErrorText error={action.error} />
        <DialogFooter className="sm:flex-wrap sm:items-center">
          {free === 0 && onManageSeats && (
            <Button
              type="button"
              variant="outline"
              className="max-sm:order-last sm:mr-auto"
              onClick={onManageSeats}
            >
              Manage seats
            </Button>
          )}
          {free > 0 && inviteLink && (
            <Button
              type="button"
              variant="ghost"
              className="max-sm:order-last sm:mr-auto"
              onClick={() => void copy(inviteLink)}
            >
              {copied ? (
                <CheckIcon />
              ) : (
                <LinkIcon />
              )}
              {copied ? "Copied" : "Copy invite link"}
            </Button>
          )}
          <Button type="button" variant="outline" disabled={action.pending} onClick={close}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!ready.length || !fits(ready) || action.pending}
            onClick={() => void send(ready)}
          >
            {spinner}
            {sendLabel(ready.length)}
          </Button>
        </DialogFooter>
      </>
    )

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (action.pending) return
        if (next) setOpen(true)
        else close()
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto sm:max-w-md">
        {body}
      </DialogContent>
    </Dialog>
  )
}
