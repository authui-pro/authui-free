import type { ReactNode } from "react"

import { RotateCwIcon, UserPlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

import { InviteBouncedInkArt } from "../illustrations/invite-bounced-ink-art"
import { InvitePlaneSentInkArt } from "../illustrations/invite-plane-sent-ink-art"
import { InvitesSentTonalArt } from "../illustrations/invites-sent-tonal-art"
import { ErrorText } from "../teams-kit/error-text"
import { MailAvatar, MemberAvatar } from "../teams-kit/member-avatar"
import { roleLabel } from "../teams-kit/roles"
import { StatusBadge } from "../teams-kit/status-badge"
import type { TeamsError } from "../teams-kit/teams-error"
import type { InviteResult, KnownPerson } from "./invite-members-data"

// Copyright (c) 2026 AuthUI · invite-members 1.0.0 · MIT License · https://authui.pro/license

function Row({
  email,
  person,
  line,
  status,
}: {
  email: string
  person?: KnownPerson
  line: string
  status: ReactNode
}) {
  return (
    <li className="flex min-w-0 items-center gap-3 px-3 py-2.5">
      {person ? <MemberAvatar person={person} size="sm" /> : <MailAvatar size="sm" />}
      <div className="grid min-w-0 flex-1 leading-snug">
        <span className="truncate text-sm font-medium">{email}</span>
        <span className="text-muted-foreground text-[13px]">{line}</span>
      </div>
      {status}
    </li>
  )
}

/**
 * After a send: "Invitation sent" (one, the paper plane) or "2 invitations sent", each address
 * Pending, then seats and the invite link; when some failed, "1 of 2 invitations sent" with
 * why and Try again.
 */
export function InviteResults({
  result,
  organizationName,
  expiresOn,
  personOf,
  seats,
  link,
  onInviteMore,
  onDone,
  onRetry,
  pending = false,
  error,
}: {
  result: InviteResult
  organizationName: string
  /** "Dec 6, 2026", when the expiry note is on. */
  expiresOn?: string
  personOf: (email: string) => KnownPerson | undefined
  /** The seat meter after the send. */
  seats?: ReactNode
  /** The invite link to copy. */
  link?: ReactNode
  onInviteMore: () => void
  onDone: () => void
  onRetry: () => void
  pending?: boolean
  error?: TeamsError | null
}) {
  const teams = result.teamNames?.length ? ` · ${result.teamNames.join(", ")}` : ""
  const total = result.sent.length + result.failed.length
  const sentRows = result.sent.map((recipient) => (
    <Row
      key={recipient.email}
      email={recipient.email}
      person={personOf(recipient.email)}
      line={`${roleLabel(recipient.role)}${teams}`}
      status={<StatusBadge status="pending" />}
    />
  ))

  if (result.failed.length) {
    const first = result.failed[0]!
    return (
      <>
        <InviteBouncedInkArt className="w-44 max-w-full justify-self-center [&>svg]:h-auto [&>svg]:max-w-full" />
        <DialogHeader className="place-items-center text-center">
          <DialogTitle className="text-lg font-semibold">
            {result.sent.length} of {total} invitations sent
          </DialogTitle>
          <DialogDescription>
            {result.failed.length === 1
              ? `${first.email} couldn’t be invited${first.reason ? `: ${first.reason}` : ""}.`
              : `${String(result.failed.length)} addresses couldn’t be invited.`}
          </DialogDescription>
        </DialogHeader>
        <ul className="m-0 list-none divide-y rounded-lg border p-0">
          {sentRows}
          {result.failed.map((failure) => (
            <Row
              key={failure.email}
              email={failure.email}
              person={personOf(failure.email)}
              line={failure.detail ?? failure.reason ?? "Not sent"}
              status={<StatusBadge tone="fail">Not sent</StatusBadge>}
            />
          ))}
        </ul>
        <ErrorText error={error} />
        <DialogFooter>
          <Button type="button" variant="outline" disabled={pending} onClick={onDone}>
            Close
          </Button>
          <Button type="button" disabled={pending} onClick={onRetry}>
            <RotateCwIcon className={pending ? "animate-spin" : undefined} />
            Try again
          </Button>
        </DialogFooter>
      </>
    )
  }

  const one = result.sent.length === 1
  return (
    <>
      {one ? (
        <InvitePlaneSentInkArt className="w-44 max-w-full justify-self-center [&>svg]:h-auto [&>svg]:max-w-full" />
      ) : (
        <InvitesSentTonalArt className="w-40 max-w-full justify-self-center [&>svg]:h-auto [&>svg]:max-w-full" />
      )}
      <DialogHeader className="place-items-center text-center">
        <DialogTitle className="text-lg font-semibold">
          {one ? "Invitation sent" : `${String(result.sent.length)} invitations sent`}
        </DialogTitle>
        <DialogDescription>
          {one
            ? `${result.sent[0]!.email} got a link to join ${organizationName.replace(/\.$/, "")}.`
            : `We emailed them a link to join ${organizationName.replace(/\.$/, "")}.`}
          {expiresOn && (one ? ` It expires on ${expiresOn}.` : ` Links expire on ${expiresOn}.`)}
        </DialogDescription>
      </DialogHeader>
      <ul className="m-0 list-none divide-y rounded-lg border p-0">{sentRows}</ul>
      {seats}
      {link}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onInviteMore}>
          <UserPlusIcon />
          Invite more
        </Button>
        <Button type="button" onClick={onDone}>
          Done
        </Button>
      </DialogFooter>
    </>
  )
}
