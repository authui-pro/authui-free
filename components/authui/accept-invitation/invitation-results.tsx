"use client"

import { useState } from "react"

import { ArrowRightIcon, CheckIcon, BellIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { DeclinedDoorClosedIsoArt } from "../illustrations/declined-door-closed-iso-art"
import { JoinedDoorOpenIsoArt } from "../illustrations/joined-door-open-iso-art"
import { NoFreeSeatsTonalArt } from "../illustrations/no-free-seats-tonal-art"
import { ErrorText } from "../teams-kit/error-text"
import { roleLabel } from "../teams-kit/roles"
import { StatusBadge } from "../teams-kit/status-badge"
import type { Role } from "../teams-kit/types"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { asRole, teamsPhrase } from "./accept-invitation-data"
import { InvitationResult } from "./invitation-result"

// Copyright (c) 2026 AuthUI · shared file 05c264d1 · MIT License · https://authui.pro/license

const arrow = (
  <ArrowRightIcon />
)

/** "You joined Example Inc.": the open door, the role badge, the team, Open the organization. */
export function JoinedView({
  organizationName,
  role,
  teams,
  inviterName,
  onClose,
  onOpenOrganization,
}: {
  organizationName: string
  role: Role
  /** Leave out to not name the teams. */
  teams?: readonly string[]
  inviterName: string
  onClose?: () => void
  onOpenOrganization?: () => void
}) {
  return (
    <InvitationResult
      art={<JoinedDoorOpenIsoArt className="w-48 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />}
      badge={<StatusBadge tone="on">{roleLabel(role)}</StatusBadge>}
      title={`You joined ${organizationName}`}
      actions={
        (onClose || onOpenOrganization) && (
          <>
            {onClose && (
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
            )}
            {onOpenOrganization && (
              <Button type="button" onClick={onOpenOrganization}>
                Open {organizationName}
                {arrow}
              </Button>
            )}
          </>
        )
      }
    >
      You’re {asRole(role)}
      {teams && teams.length > 0 && <> of {teamsPhrase(teams)}</>}. {inviterName} will see you in
      Members.
    </InvitationResult>
  )
}

/** "Invitation declined": the closed door; the inviter was told and the link is dead. */
export function DeclinedView({
  inviterName,
  appName,
  onClose,
  onGoToApp,
}: {
  inviterName: string
  appName: string
  onClose?: () => void
  onGoToApp?: () => void
}) {
  return (
    <InvitationResult
      art={
        <DeclinedDoorClosedIsoArt className="w-48 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
      }
      badge={<StatusBadge status="declined" />}
      title="Invitation declined"
      actions={
        (onClose || onGoToApp) && (
          <>
            {onClose && (
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
            )}
            {onGoToApp && (
              <Button type="button" onClick={onGoToApp}>
                Go to {appName}
              </Button>
            )}
          </>
        )
      }
    >
      We let {inviterName} know. The link in the email no longer works.
    </InvitationResult>
  )
}

/**
 * "Example Inc. has no free seats": the invitation stays valid; Notify tells the inviter (runs
 * `onNotify`, then shows "Notified").
 */
export function NoSeatsView({
  organizationName,
  inviterName,
  validUntil,
  onBack,
  onNotify,
}: {
  organizationName: string
  inviterName: string
  /** "Dec 4, 2026": "Your invitation stays valid until …". */
  validUntil?: string
  onBack?: () => void
  onNotify?: () => TeamsResult
}) {
  const action = useTeamsAction()
  const [done, setDone] = useState(false)

  return (
    <InvitationResult
      art={<NoFreeSeatsTonalArt className="w-48 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />}
      title={`${organizationName} has no free seats`}
      actions={
        (onBack || onNotify) && (
          <>
            {onBack && (
              <Button type="button" variant="outline" onClick={onBack}>
                Back
              </Button>
            )}
            {onNotify && (
              <Button
                type="button"
                disabled={done || action.pending}
                onClick={() => {
                  void action.run(onNotify).then((ok) => {
                    if (ok) setDone(true)
                  })
                }}
              >
                {done ? (
                  <CheckIcon />
                ) : (
                  <BellIcon />
                )}
                {done ? `${inviterName} was notified` : `Notify ${inviterName}`}
              </Button>
            )}
          </>
        )
      }
      footer={<ErrorText error={action.error} />}
    >
      Ask {inviterName} to free one up.
      {validUntil && <> Your invitation stays valid until {validUntil}.</>}
    </InvitationResult>
  )
}
