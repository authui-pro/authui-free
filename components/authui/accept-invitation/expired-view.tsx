"use client"

import { SendIcon, CheckIcon, Loader2Icon, InfoIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { InviteHourglassGlassArt } from "../illustrations/invite-hourglass-glass-art"
import { InviteRevokedGlassArt } from "../illustrations/invite-revoked-glass-art"
import { RequestSentGlassArt } from "../illustrations/request-sent-glass-art"
import { ErrorText } from "../teams-kit/error-text"
import { OrgAvatar } from "../teams-kit/org-avatar"
import type { Role } from "../teams-kit/types"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { asRole, endSentence, type InvitationOrg } from "./accept-invitation-data"
import { InvitationResult } from "./invitation-result"

// Copyright (c) 2026 AuthUI · shared file df946e89 · MIT License · https://authui.pro/license

const send = (
  <SendIcon />
)

/**
 * A dead invitation link: "expired" (the hourglass; when it was sent and ran out), "revoked" (by
 * whom and when) or "requested" (a new invitation was asked for). "Ask for a new invite" runs
 * `onRequest` and calls `onRequested` when it worked; the parent shows "requested".
 */
export function ExpiredView({
  kind,
  organization,
  email,
  role,
  askName,
  roleNote,
  timeline,
  revokedLine,
  orgDetail,
  signedInAs,
  appName,
  onGoToApp,
  onSignOut,
  onRequest,
  onRequested,
  onBack,
}: {
  kind: "expired" | "revoked" | "requested"
  organization: InvitationOrg
  /** The invited address. */
  email: string
  role: Role
  /** Who gets the request for a new invitation (the inviter): "Jordan Doe". */
  askName: string
  /** "Billing covers invoices and payment only." */
  roleNote?: string
  /** "It was sent on Nov 15 and expired on Nov 22, 2026." */
  timeline?: string
  /** "Jordan Doe revoked it on Nov 28, 2026." */
  revokedLine?: string
  /** "12 members · Team plan": shows the organization row. */
  orgDetail?: string
  /** The signed-in address: "Signed in as … · Sign out". */
  signedInAs?: string
  appName: string
  onGoToApp?: () => void
  onSignOut?: () => void
  /** Asks the inviter for a new invitation on your backend. */
  onRequest?: () => TeamsResult
  onRequested?: () => void
  /** From "requested": back to the expired or revoked state. */
  onBack?: () => void
}) {
  const action = useTeamsAction()

  if (kind === "requested")
    return (
      <InvitationResult
        art={<RequestSentGlassArt className="w-52 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />}
        title={`Request sent to ${askName}`}
        actions={
          <>
            {onBack && (
              <Button type="button" variant="outline" onClick={onBack}>
                Back
              </Button>
            )}
            <Button type="button" disabled>
              <CheckIcon />
              Requested
            </Button>
          </>
        }
      >
        We asked for a new invitation for {email}. You’ll get it by email.
      </InvitationResult>
    )

  const ask = onRequest && (
    <Button
      type="button"
      disabled={action.pending}
      onClick={() => {
        void action.run(onRequest).then((ok) => {
          if (ok) onRequested?.()
        })
      }}
    >
      {action.pending ? (
        <Loader2Icon className="animate-spin" />
      ) : (
        send
      )}
      Ask for a new invite
    </Button>
  )
  const goToApp = onGoToApp && (
    <Button type="button" variant="outline" onClick={onGoToApp}>
      Go to {appName}
    </Button>
  )

  if (kind === "revoked")
    return (
      <InvitationResult
        art={
          <InviteRevokedGlassArt className="w-52 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
        }
        title="This invitation was revoked"
        actions={
          (goToApp || ask) && (
            <>
              {goToApp}
              {ask}
            </>
          )
        }
        footer={<ErrorText error={action.error} />}
      >
        {revokedLine ?? "An admin revoked it."} The link no longer works.
      </InvitationResult>
    )

  return (
    <InvitationResult
      art={
        <InviteHourglassGlassArt className="w-52 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
      }
      title="This invitation has expired"
      body={
        <>
          {orgDetail && (
            <div className="flex min-w-0 items-center gap-3 rounded-lg border p-3">
              <OrgAvatar org={organization} />
              <span className="grid min-w-0 leading-snug">
                <span className="truncate font-medium">{organization.name}</span>
                <span className="text-muted-foreground truncate text-[13px]">{orgDetail}</span>
              </span>
            </div>
          )}
          <div
            role="note"
            className="text-muted-foreground flex items-start gap-2 rounded-lg border p-3 text-[13px] leading-normal"
          >
            <InfoIcon className="mt-px size-4 flex-none" />
            <span>
              If an admin revoked it, the link won’t work either. Ask {askName} for a new
              invitation.
            </span>
          </div>
        </>
      }
      actions={
        (goToApp || ask) && (
          <>
            {goToApp}
            {ask}
          </>
        )
      }
      footer={
        <>
          <ErrorText error={action.error} />
          {signedInAs && (
            <p className="text-muted-foreground m-0 text-[13px]">
              Signed in as {signedInAs}
              {onSignOut && (
                <>
                  {" · "}
                  <button
                    type="button"
                    className="text-foreground font-medium underline underline-offset-4"
                    onClick={onSignOut}
                  >
                    Sign out
                  </button>
                </>
              )}
            </p>
          )}
        </>
      }
    >
      {askName} invited {email} to {organization.name} as {endSentence(asRole(role))}
      {roleNote && <> {roleNote}</>}
      {timeline && <> {timeline}</>}
    </InvitationResult>
  )
}
