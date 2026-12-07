"use client"

import { ArrowRightIcon, CircleCheckIcon, CheckIcon, UsersIcon, Loader2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { DoorNameplateIsoArt } from "../illustrations/door-nameplate-iso-art"
import { ErrorText } from "../teams-kit/error-text"
import { formatDate, formatDay, type DateFormat } from "../teams-kit/format"
import { MemberAvatar } from "../teams-kit/member-avatar"
import { OrgAvatar } from "../teams-kit/org-avatar"
import { ROLES, roleLabel } from "../teams-kit/roles"
import { isTeamsError } from "../teams-kit/teams-error"
import type { Role } from "../teams-kit/types"
import { useControllable } from "../teams-kit/use-controllable"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { orgLine } from "./accept-invitation-data"
import { roleNote } from "./accept-invitation-data"
import { teamsPhrase } from "./accept-invitation-data"
import {
  asRole,
  sameEmail,
  type InvitationDetails,
  type InvitationInput,
  type SignedInAccount,
} from "./accept-invitation-data"
import { AccountMenu } from "./account-menu"
import { DeclineDialog } from "./decline-dialog"
import { ExpiredView } from "./expired-view"
import { ProviderTile } from "./invitation-result"
import { DeclinedView, JoinedView, NoSeatsView } from "./invitation-results"
import { OtherAccountView } from "./other-account-view"

// Copyright (c) 2026 AuthUI · accept-invitation 1.0.0 · MIT License · https://authui.pro/license

/**
 * What the page shows: the invitation ("invite", with the Decline confirm over it: "decline"),
 * "You joined", "Invitation declined", "no free seats", or "requested" (a new invitation was
 * asked for). Expired, revoked, the wrong account and already a member follow from the props.
 */
export type AcceptInvitationView =
  "invite" | "decline" | "accepted" | "declined" | "no-seats" | "requested"

export interface AcceptInvitationProps extends DateFormat {
  invitation: InvitationDetails
  /** The account signed in now; another address than the invitation's shows "another account". */
  account: SignedInAccount
  /** Accepts on your backend. Return `{ code: "no_seats" }` to show "no free seats". */
  onAccept: (input: InvitationInput) => TeamsResult
  /** After it worked (the page shows "You joined"). */
  onAccepted?: () => void
  /** Declines on your backend (the inviter is told). */
  onDecline: (input: InvitationInput) => TeamsResult
  /** Expired or revoked: asks the inviter for a new invitation on your backend. */
  onRequestInvite?: (input: InvitationInput) => TeamsResult
  /** No free seats: tells the inviter on your backend. */
  onNotifyInviter?: (input: InvitationInput) => TeamsResult
  /** Switches to another signed-in account (or signs in as `email`). */
  onSwitchAccount?: (email: string) => void
  onSignOut?: () => void
  /** Every account signed in on this device, for the account menu. */
  accounts?: readonly SignedInAccount[]
  onAddAccount?: () => void
  /** The person is already in the organization: "You're already in Example Inc." */
  membership?: { role: Role; teams?: readonly string[] } | null
  /** Your product's name: the header and "Go to Example App" (default "the app"). */
  appName?: string
  onGoToApp?: () => void
  onOpenOrganization?: () => void
  /** "Close" on the result states and the already-a-member card. */
  onClose?: () => void
  /** Which view shows (controlled); leave out to let the page keep it. */
  view?: AcceptInvitationView
  defaultView?: AcceptInvitationView
  onViewChange?: (view: AcceptInvitationView) => void
  className?: string
}

const arrow = (
  <ArrowRightIcon />
)

/**
 * The page behind an invitation email's link: "Join Example Inc." with who invited you and as
 * what
 * , their message
 * ; Decline (confirmed) or Accept
 * ("Continue with Okta" when the organization uses SSO)
 * calls `onAccept` / `onDecline`. The wrong account, an expired or revoked invitation, already a
 * member and no free seats each get their own state.
 */
export function AcceptInvitation({
  invitation,
  account,
  onAccept,
  onAccepted,
  onDecline,
  onRequestInvite,
  onNotifyInviter,
  onSwitchAccount,
  onSignOut,
  accounts,
  onAddAccount,
  membership,
  appName,
  onGoToApp,
  onOpenOrganization,
  onClose,
  view: viewProp,
  defaultView = "invite",
  onViewChange,
  locale,
  timeZone,
  className,
}: AcceptInvitationProps) {
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const action = useTeamsAction()
  const org = invitation.organization
  const inviter = invitation.invitedBy
  const input: InvitationInput = { invitationId: invitation.id }
  const dateFormat = { locale, timeZone }
  const expires =
    invitation.expiresAt === undefined ? undefined : formatDate(invitation.expiresAt, dateFormat)
  const label = roleLabel(invitation.role)
  const article = asRole(invitation.role).slice(0, -label.length)

  async function accept() {
    let noSeats = false
    const ok = await action.run(async () => {
      const result = await onAccept(input)
      if (isTeamsError(result) && result.code === "no_seats") noSeats = true
      return result
    })
    if (noSeats) {
      action.setError(null)
      setView("no-seats")
      return
    }
    if (!ok) return
    setView("accepted")
    onAccepted?.()
  }

  async function decline() {
    if (await action.run(() => onDecline(input))) setView("declined")
  }

  let content
  if (view === "accepted") {
    content = (
      <JoinedView
        organizationName={org.name}
        role={invitation.role}
        teams={invitation.teams}
        inviterName={inviter.name}
        onClose={onClose}
        onOpenOrganization={onOpenOrganization}
      />
    )
  } else if (view === "declined") {
    content = (
      <DeclinedView
        inviterName={inviter.name}
        appName={appName ?? "the app"}
        onClose={onClose}
        onGoToApp={onGoToApp}
      />
    )
  } else if (view === "no-seats") {
    content = (
      <NoSeatsView
        organizationName={org.name}
        inviterName={inviter.name}
        validUntil={expires}
        onBack={() => setView("invite")}
        onNotify={onNotifyInviter && (() => onNotifyInviter(input))}
      />
    )
  } else if (
    view === "requested" ||
    invitation.status === "expired" ||
    invitation.status === "revoked"
  ) {
    const kind = view === "requested" ? "requested" : (invitation.status as "expired" | "revoked")
    content = (
      <ExpiredView
        kind={kind}
        organization={org}
        email={invitation.email}
        role={invitation.role}
        askName={inviter.name}
        roleNote={roleNote(invitation.role)}
        timeline={
          invitation.sentAt && invitation.expiresAt
            ? `It was sent on ${formatDay(invitation.sentAt, dateFormat)} and expired on ${formatDate(invitation.expiresAt, dateFormat)}.`
            : undefined
        }
        revokedLine={
          invitation.revokedAt
            ? `${invitation.revokedBy ?? "An admin"} revoked it on ${formatDate(invitation.revokedAt, dateFormat)}.`
            : undefined
        }
        orgDetail={orgLine(org) || undefined}
        signedInAs={account.email}
        appName={appName ?? "the app"}
        onGoToApp={onGoToApp}
        onSignOut={onSignOut}
        onRequest={onRequestInvite && (() => onRequestInvite(input))}
        onRequested={() => setView("requested")}
        onBack={() => setView("invite")}
      />
    )
  } else if (membership) {
    content = (
      <div role="status" className="grid gap-5 text-left">
        <div className="flex items-start gap-3">
          <span className="relative flex-none">
            <OrgAvatar org={org} size="lg" />
            <span className="bg-card absolute -right-1.5 -bottom-1.5 grid size-5 place-items-center rounded-full">
              <CircleCheckIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
            </span>
          </span>
          <div className="grid min-w-0 gap-1">
            <h2 className="m-0 text-lg leading-tight font-semibold">
              You’re already in {org.name}
            </h2>
            <p className="text-muted-foreground m-0">
              {inviter.name} invited {invitation.email}, but you’re already a member.
            </p>
          </div>
        </div>
        <dl className="m-0 grid grid-cols-[minmax(7rem,auto)_1fr] overflow-hidden rounded-lg border text-sm">
          <dt className="bg-muted/50 text-muted-foreground border-b px-3 py-2.5">Role</dt>
          <dd className="m-0 border-b px-3 py-2.5">
            {roleLabel(membership.role)}
            <span className="text-muted-foreground">
              {" · "}
              {ROLES[membership.role].description.toLowerCase()}
            </span>
          </dd>
          {membership.teams && membership.teams.length > 0 && (
            <>
              <dt className="bg-muted/50 text-muted-foreground border-b px-3 py-2.5">Teams</dt>
              <dd className="m-0 border-b px-3 py-2.5">{membership.teams.join(", ")}</dd>
            </>
          )}
          <dt className="bg-muted/50 text-muted-foreground border-b px-3 py-2.5">Signed in as</dt>
          <dd className="m-0 flex min-w-0 items-center gap-2 border-b px-3 py-2.5">
            <MemberAvatar
              person={{ name: account.name ?? account.email, avatarUrl: account.avatarUrl }}
              size="xs"
            />
            <span className="truncate">{account.email}</span>
          </dd>
          {orgLine(org) && (
            <>
              <dt className="bg-muted/50 text-muted-foreground border-b px-3 py-2.5">
                Organization
              </dt>
              <dd className="m-0 border-b px-3 py-2.5">{orgLine(org)}</dd>
            </>
          )}
        </dl>
        {invitation.message && (
          <p className="text-muted-foreground m-0 text-[13px]">
            {inviter.name.split(" ")[0]}’s note: “{invitation.message}”
          </p>
        )}
        {(onClose || onOpenOrganization) && (
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {onClose && (
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
            )}
            {onOpenOrganization && (
              <Button type="button" onClick={onOpenOrganization}>
                Open {org.name}
                {arrow}
              </Button>
            )}
          </div>
        )}
      </div>
    )
  } else if (!sameEmail(account.email, invitation.email)) {
    content = (
      <OtherAccountView
        organizationName={org.name}
        inviterName={inviter.name}
        invited={{ ...invitation.invitee, email: invitation.email }}
        role={invitation.role}
        roleNote={roleNote(invitation.role)}
        current={account}
        invitedDetail={
          org.memberCount === undefined
            ? `to ${org.name}`
            : `to ${org.name} · ${String(org.memberCount)} members`
        }
        validUntil={expires}
        onSignOut={onSignOut}
        onSwitch={onSwitchAccount && (() => onSwitchAccount(invitation.email))}
      />
    )
  } else {
    const sso = invitation.sso
    content = (
      <div className="grid justify-items-center gap-5 text-center">
        <DoorNameplateIsoArt className="w-40 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
        <div className="flex min-w-0 items-center gap-3 text-left">
          <OrgAvatar org={org} />
          <span className="grid min-w-0 leading-snug">
            <span className="truncate font-medium">{org.name}</span>
            {orgLine(org) && (
              <span className="text-muted-foreground truncate text-[13px]">{orgLine(org)}</span>
            )}
          </span>
        </div>
        <div className="grid gap-2">
          <h1 className="m-0 text-2xl leading-tight font-semibold tracking-tight">
            Join {org.name}
          </h1>
          <p className="m-0 text-[15px] leading-relaxed">
            <span className="font-medium">{inviter.name}</span> ({inviter.email}) invited you to
            join as {article}
            <span className="font-medium">{label}</span>.
          </p>
        </div>
        {invitation.message && (
          <figure className="bg-muted/60 m-0 flex w-full gap-3 rounded-lg border p-3 text-left">
            <MemberAvatar person={inviter} size="sm" />
            <div className="grid min-w-0 gap-0.5">
              <figcaption className="text-muted-foreground text-xs">
                Message from {inviter.name.split(" ")[0]}
              </figcaption>
              <blockquote className="m-0">{invitation.message}</blockquote>
            </div>
          </figure>
        )}
        <ul className="m-0 grid w-full list-none gap-2 p-0 text-left">
          <li className="flex items-start gap-2">
            <CheckIcon className="text-muted-foreground mt-0.5 size-4 flex-none" />
            {roleNote(invitation.role).replace(/\.$/, "")}
          </li>
          {invitation.teams && invitation.teams.length > 0 && (
            <li className="flex items-start gap-2">
              <UsersIcon className="text-muted-foreground mt-0.5 size-4 flex-none" />
              You’ll join {teamsPhrase(invitation.teams)}
            </li>
          )}
        </ul>
        {sso && (
          <p className="text-muted-foreground m-0 flex items-center gap-2 text-[13px]">
            <ProviderTile name={sso.provider} />
            {org.name} uses {sso.provider}
            {sso.domain ? ` for @${sso.domain} sign-in.` : " for sign-in."}
          </p>
        )}
        <ErrorText error={view === "decline" ? null : action.error} />
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:justify-center">
          <Button
            type="button"
            variant="outline"
            disabled={action.pending}
            onClick={() => {
              action.setError(null)
              setView("decline")
            }}
          >
            Decline
          </Button>
          <Button type="button" disabled={action.pending} onClick={() => void accept()}>
            {action.pending && view !== "decline" && (
              <Loader2Icon className="animate-spin" />
            )}
            {sso && !(action.pending && view !== "decline") && (
              <ProviderTile name={sso.provider} inverted />
            )}
            {sso ? `Continue with ${sso.provider}` : "Accept invitation"}
          </Button>
        </div>
        <div className="text-muted-foreground grid gap-2 text-[13px]">
          <p className="m-0">
            Signed in as {account.email}
            {onSignOut && (
              <>
                {" · "}
                <button
                  type="button"
                  className="text-foreground font-medium underline underline-offset-4"
                  onClick={onSignOut}
                >
                  Not you?
                </button>
              </>
            )}
          </p>
          {expires && <p className="m-0">Expires on {expires}</p>}
          <p className="m-0 text-xs leading-normal">
            By joining, admins of {org.name} can see your name, email and activity in this
            workspace.
          </p>
        </div>
        <DeclineDialog
          open={view === "decline"}
          onOpenChange={(open) => setView(open ? "decline" : "invite")}
          inviterName={inviter.name}
          onConfirm={() => void decline()}
          pending={action.pending}
          error={view === "decline" ? action.error : null}
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        "bg-muted/40 text-foreground w-full overflow-hidden rounded-xl border text-sm",
        className,
      )}
    >
      <header className="bg-background flex h-14 items-center gap-2 border-b px-4 sm:px-6">
        {appName && (
          <>
            <OrgAvatar org={{ name: appName }} size="sm" />
            <span className="truncate font-medium">{appName}</span>
          </>
        )}
        <span className="ml-auto">
          <AccountMenu
            current={account}
            accounts={accounts}
            onSwitch={onSwitchAccount}
            onAdd={onAddAccount}
            label={`Accounts: signed in as ${account.email}`}
            triggerClassName="focus-visible:ring-ring/50 rounded-full outline-none focus-visible:ring-3"
          >
            <MemberAvatar
              person={{ name: account.name ?? account.email, avatarUrl: account.avatarUrl }}
              size="sm"
            />
          </AccountMenu>
        </span>
      </header>
      <main className="grid place-items-center px-4 py-10 sm:px-6 sm:py-12">
        <div
          className={cn(
            "bg-card text-card-foreground w-full max-w-[28rem] rounded-xl border p-6 shadow-sm sm:p-8",
          )}
        >
          {content}
        </div>
      </main>
    </div>
  )
}
