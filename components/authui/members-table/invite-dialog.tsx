"use client"

import { useId, useState } from "react"

import { InfoIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { InviteSentSeatGlassArt } from "../illustrations/invite-sent-seat-glass-art"
import { SeatsFullMeterUiArt } from "../illustrations/seats-full-meter-ui-art"
import { ErrorText } from "../teams-kit/error-text"
import { firstName, formatDate, plural, type DateFormat } from "../teams-kit/format"
import { MailAvatar } from "../teams-kit/member-avatar"
import { Note } from "../teams-kit/note"
import { ROLES } from "../teams-kit/roles"
import { SeatMeter } from "../teams-kit/seat-meter"
import type { DateInput, Role, Seats } from "../teams-kit/types"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { freeSeats, isEmail, type InviteInput } from "./members-data"
import { RoleSelect } from "./role-select"

// Copyright (c) 2026 AuthUI · shared file cbafa561 · MIT License · https://authui.pro/license

/** What the invite dialog shows: closed, the form, "Invitation sent", "No seats left". */
export type InviteView = "closed" | "form" | "sent" | "full"

const INVITE_ROLES: readonly Role[] = ["admin", "member", "billing", "viewer", "guest"]
const DAY = 86_400_000
const toTime = (value: DateInput) => (value instanceof Date ? value : new Date(value)).getTime()

/** "lucas@example.com" → "Lucas". */
const nameOf = (email: string) => {
  const word = firstName(email.split("@")[0]!.split(/[._-]/)[0] ?? email)
  return word.charAt(0).toUpperCase() + word.slice(1)
}

/**
 * "Invite members to Example Inc.": emails as chips, a role (Guest takes no seat) and the seats;
 * then "Invitation sent" with the seats it holds, and "No seats left" when the plan is full
 * (invite a guest instead, or Manage seats). Without `seats` there is no seat count (a free plan:
 * `note` says its limit).
 */
export function InviteMembersDialog({
  organizationName,
  view,
  onViewChange,
  onInvite,
  seats,
  note,
  defaultEmails = [],
  inviteDays = 7,
  now,
  format,
  onManageSeats,
}: {
  organizationName: string
  view: InviteView
  onViewChange: (view: InviteView) => void
  /** Sends the invitations. Return a `TeamsError` (`already_member`, `no_seats`…) to stay. */
  onInvite: (input: InviteInput) => TeamsResult
  /** Seats after every change so far; leave out on plans without seats. */
  seats?: Seats | null
  /** A line under the title: "Side Project is on the Free plan: up to 3 members." */
  note?: string
  defaultEmails?: readonly string[]
  /** How long an invitation link works. */
  inviteDays?: number
  now: DateInput
  format?: DateFormat
  /** "Manage seats" in the No seats left view; without it, no button. */
  onManageSeats?: () => void
}) {
  const id = useId()
  const [emails, setEmails] = useState<readonly string[]>(view === "sent" ? [] : defaultEmails)
  const [draft, setDraft] = useState("")
  const [role, setRole] = useState<Role>("member")
  const [sent, setSent] = useState<InviteInput>({
    emails: view === "sent" ? defaultEmails : [],
    role: "member",
  })
  const action = useTeamsAction()
  const bad = emails.filter((email) => !isEmail(email))
  const free = seats ? freeSeats(seats) : Infinity
  const needs = role === "guest" ? 0 : emails.length
  const short = seats && needs > free

  const add = (text: string) => {
    const found = text
      .split(/[\s,;]+/)
      .map((part) => part.trim().toLowerCase())
      .filter(Boolean)
    if (found.length > 0)
      setEmails((list) => [...list, ...found.filter((email) => !list.includes(email))])
    setDraft("")
  }
  const reset = (nextRole: Role = "member") => {
    setEmails([])
    setDraft("")
    setRole(nextRole)
    action.setError(null)
  }
  const close = () => {
    if (action.pending) return
    reset()
    onViewChange("closed")
  }

  async function send() {
    const all = draft.trim() ? [...emails, draft.trim().toLowerCase()] : emails
    if (all.length === 0 || all.some((email) => !isEmail(email))) {
      add(draft)
      return
    }
    const input: InviteInput = { emails: all, role }
    if (!(await action.run(() => onInvite(input)))) return
    setSent(input)
    reset()
    onViewChange("sent")
  }

  const until = formatDate(toTime(now) + inviteDays * DAY, format)
  const sentSeat = sent.role !== "guest"

  return (
    <Dialog open={view !== "closed"} onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto sm:max-w-lg">
        {view === "sent" ? (
          <>
            <InviteSentSeatGlassArt className="mx-auto w-56 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
            <DialogHeader className="place-items-center text-center">
              <DialogTitle>
                {sent.emails.length === 1
                  ? `Invitation sent to ${sent.emails[0]!}`
                  : `${plural(sent.emails.length, "invitation")} sent`}
              </DialogTitle>
              <DialogDescription>
                {sent.emails.length === 1 ? nameOf(sent.emails[0]!) : "They"}{" "}
                {sent.emails.length === 1 ? "joins" : "join"} as{" "}
                {sent.role === "admin" ? "an" : "a"} {ROLES[sent.role].label} when they accept.{" "}
                {sentSeat
                  ? `The invitation holds a seat until ${until}.`
                  : "Guests don’t take a seat."}
              </DialogDescription>
            </DialogHeader>
            {seats && <SeatMeter seats={seats} />}
            {seats && free === 0 && (
              <Note
                icon={
                  <InfoIcon />
                }
              >
                <b>No seats left.</b> Remove someone or add seats to invite more members. Guests
                don’t need a seat.
              </Note>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onViewChange(seats && free === 0 ? "full" : "form")}
              >
                Invite another
              </Button>
              <Button type="button" onClick={close}>
                Done
              </Button>
            </DialogFooter>
          </>
        ) : view === "full" ? (
          <>
            <SeatsFullMeterUiArt className="mx-auto w-56 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
            <DialogHeader className="place-items-center text-center">
              <DialogTitle>No seats left</DialogTitle>
              <DialogDescription>
                {organizationName} uses all {seats?.total ?? 0} seats
                {seats
                  ? `: ${plural(seats.used, "member")} and ${plural(seats.pending ?? 0, "pending invitation")}`
                  : ""}
                . Add seats or remove someone to invite another member. Guests don’t need a seat.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="sm:flex-wrap sm:items-center">
              <Button
                type="button"
                variant="link"
                className="text-foreground h-auto px-0 underline underline-offset-4 max-sm:order-last sm:mr-auto"
                onClick={() => {
                  reset("guest")
                  onViewChange("form")
                }}
              >
                Invite as guest
              </Button>
              <Button type="button" variant="outline" onClick={close}>
                Cancel
              </Button>
              {onManageSeats && (
                <Button
                  type="button"
                  onClick={() => {
                    close()
                    onManageSeats()
                  }}
                >
                  Manage seats
                </Button>
              )}
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Invite members to {organizationName}</DialogTitle>
              <DialogDescription>
                {note ? `${note} ` : ""}They get an email with a link that expires in{" "}
                {plural(inviteDays, "day")}.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                <div
                  className={cn(
                    "border-input focus-within:border-ring focus-within:ring-ring/50 dark:bg-input/30 flex min-h-9 min-w-0 flex-1 flex-wrap items-center gap-1.5 rounded-md border px-2 py-1 focus-within:ring-3",
                    bad.length > 0 && "border-destructive",
                  )}
                >
                  {emails.map((email) => (
                    <span
                      key={email}
                      className={cn(
                        "bg-muted inline-flex h-7 max-w-full items-center gap-1.5 rounded-md pr-1 pl-1.5 text-[13px]",
                        !isEmail(email) && "text-red-700 dark:text-red-400",
                      )}
                    >
                      <MailAvatar size="xs" />
                      <span className="truncate">{email}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${email}`}
                        className="text-muted-foreground hover:text-foreground grid size-5 place-items-center rounded [&_svg]:size-3.5"
                        onClick={() => setEmails((list) => list.filter((item) => item !== email))}
                      >
                        <XIcon />
                      </button>
                    </span>
                  ))}
                  <Input
                    id={`${id}-emails`}
                    aria-label="Emails"
                    aria-describedby={`${id}-hint`}
                    placeholder={emails.length ? "Add email…" : "name@example.com"}
                    value={draft}
                    disabled={action.pending}
                    onChange={(event) => {
                      const value = event.target.value
                      if (/[,;\s]$/.test(value)) add(value)
                      else setDraft(value)
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault()
                        if (draft.trim()) add(draft)
                        else void send()
                      }
                      if (event.key === "Backspace" && !draft && emails.length > 0)
                        setEmails((list) => list.slice(0, -1))
                    }}
                    onBlur={() => draft.trim() && add(draft)}
                    onPaste={(event) => {
                      event.preventDefault()
                      add(`${draft}${event.clipboardData.getData("text")}`)
                    }}
                    className="h-7 min-w-32 flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 dark:bg-transparent"
                  />
                </div>
                <RoleSelect
                  value={role}
                  onChange={setRole}
                  roles={INVITE_ROLES}
                  owner={false}
                  disabled={action.pending}
                  label="Role"
                />
              </div>
              <p id={`${id}-hint`} className="text-muted-foreground m-0 text-[13px]">
                {bad.length > 0
                  ? `Not an email: ${bad.join(", ")}`
                  : "Separate several emails with commas."}
              </p>
            </div>
            {seats && <SeatMeter seats={seats} />}
            {short && (
              <ErrorText
                error={`Only ${plural(free, "seat")} left. Invite fewer people or invite them as guests.`}
              />
            )}
            <ErrorText error={action.error} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button
                type="button"
                disabled={
                  action.pending ||
                  Boolean(short) ||
                  bad.length > 0 ||
                  (emails.length === 0 && !draft.trim())
                }
                onClick={() => void send()}
              >
                {action.pending
                  ? "Sending…"
                  : emails.length > 1
                    ? `Send ${String(emails.length)} invites`
                    : "Send invite"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
