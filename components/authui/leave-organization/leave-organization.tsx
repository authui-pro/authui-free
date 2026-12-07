"use client"

import { useId, useState, type ReactNode } from "react"
import { FileIcon, Building2Icon, Loader2Icon } from "lucide-react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

import { BadgeOnHookInkArt } from "../illustrations/badge-on-hook-ink-art"
import { ErrorText } from "../teams-kit/error-text"
import { Note } from "../teams-kit/note"
import type { Org } from "../teams-kit/types"
import { useControllable } from "../teams-kit/use-controllable"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { BlockedView } from "./blocked-view"
import { LeftView } from "./left-view"
import { LEAVE_REASONS } from "./leave-organization-data"
import { directorySentence, type LeaveDirectory } from "./leave-organization-data"
import { lostSentence, type LeaveLoss } from "./leave-organization-data"
import type { OwnerCandidate } from "./leave-organization-data"
import type { LeaveDestination } from "./leave-organization-data"
import { rejoinSentence } from "./leave-organization-data"
import type { LeaveInput } from "./leave-organization-data"
import { LossList } from "./leave-parts"
import { ReasonField } from "./reason-field"

// Copyright (c) 2026 AuthUI · leave-organization 1.0.0 · MIT License · https://authui.pro/license

/** What the dialog shows: the confirm form, the only-owner block, or "You left". */
export type LeaveOrganizationView = "confirm" | "blocked" | "left"

export interface LeaveOrganizationProps {
  /** The organization to leave (`slug` is what the typed confirm asks for). */
  organization: Pick<Org, "id" | "name" | "slug">
  /** The person leaving: "Mia, you're no longer a member." */
  person: { name: string }
  /**
   * Leaves the organization on your backend (revoke the membership and its sessions). Return a
   * `TeamsError` (or throw) to keep the dialog open with the error, e.g. `sole_owner`.
   */
  onLeave: (input: LeaveInput) => TeamsResult
  /** After it worked (the dialog shows "You left"). */
  onLeft?: () => void
  /** The person is the organization's only owner: the dialog opens on "You can't leave yet". */
  soleOwner?: boolean
  /** Whether the dialog is open (controlled); leave out to let it be. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Which view shows (controlled); default "blocked" for the only owner, else "confirm". */
  view?: LeaveOrganizationView
  defaultView?: LeaveOrganizationView
  onViewChange?: (view: LeaveOrganizationView) => void
  /** What they lose: teams, projects, SSO sign-in. */
  losses?: readonly LeaveLoss[]
  /** What stays; default "Files and comments you made stay in <organization>." */
  ownedNote?: ReactNode
  /** Their account comes from a directory (SCIM): the next sync may add them back. */
  directory?: LeaveDirectory | null
  /** Reasons of "Why are you leaving?"; default `LEAVE_REASONS`. */
  reasons?: readonly string[]
  defaultReason?: string
  /**
   * The email domain that can request to join ("example.com"): "request to join with your
   * @example.com email or ask an admin". Without it: "you'll need a new invitation".
   */
  rejoinDomain?: string | null
  /** Admins who could become owner, listed for the only owner. */
  candidates?: readonly OwnerCandidate[]
  /** Opens your Transfer ownership flow (the only owner's way out). */
  onTransferOwnership?: () => void
  /** Opens your Delete organization flow (a link in the only-owner view). */
  onDeleteOrganization?: () => void
  /** "Continue to" after leaving: their personal workspace, other organizations, invitations. */
  destinations?: readonly LeaveDestination[]
  onSelectDestination?: (id: string) => void
  /** After leaving: "Create organization". */
  onCreateOrganization?: () => void
  /** After leaving: "Go to my workspace". */
  onContinue?: () => void
}

/**
 * "Leave Example Inc.?": an alert dialog that says what the person loses
 * (teams, projects, SSO sign-in)
 * , asks to confirm
 * and calls `onLeave`; then shows "You left" with where to go next. The only owner sees "You
 * can't leave yet" with Transfer ownership instead. Controlled or not (`open`, `view`).
 */
export function LeaveOrganization({
  organization,
  person,
  onLeave,
  onLeft,
  soleOwner = false,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  view: viewProp,
  defaultView,
  onViewChange,
  losses = [],
  ownedNote,
  directory,
  reasons = LEAVE_REASONS,
  defaultReason = "",
  rejoinDomain,
  candidates,
  onTransferOwnership,
  onDeleteOrganization,
  destinations,
  onSelectDestination,
  onCreateOrganization,
  onContinue,
}: LeaveOrganizationProps) {
  const id = useId()
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const [view, setView] = useControllable(
    viewProp,
    defaultView ?? (soleOwner ? "blocked" : "confirm"),
    onViewChange,
  )
  const [reason, setReason] = useState(defaultReason)
  const matched = true
  const action = useTeamsAction()
  const owned = ownedNote ?? `Files and comments you made stay in ${organization.name}.`

  async function leave() {
    const input: LeaveInput = { organizationId: organization.id }
    if (reason) input.reason = reason
    if (!(await action.run(() => onLeave(input)))) return
    setView("left")
    onLeft?.()
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!action.pending) setOpen(next)
      }}
    >
      <AlertDialogContent className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto sm:max-w-md">
        {view === "left" ? (
          <LeftView
            organizationName={organization.name}
            personName={person.name}
            note="Your files stay with the organization."
            lost={lostSentence(losses)}
            destinations={destinations}
            onSelectDestination={onSelectDestination}
            onCreateOrganization={onCreateOrganization}
            onContinue={onContinue}
            rejoin={rejoinSentence(rejoinDomain, true)}
            title={(text) => (
              <AlertDialogTitle className="text-xl font-semibold">{text}</AlertDialogTitle>
            )}
            className="py-2"
          />
        ) : view === "blocked" ? (
          <>
            <AlertDialogHeader className="place-items-start text-left">
              <AlertDialogTitle className="text-lg font-semibold">
                You can’t leave {organization.name} yet
              </AlertDialogTitle>
              <AlertDialogDescription>
                You’re its only owner. Make someone else the owner first. After that you’re an Admin
                and can leave.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <BlockedView
              candidates={candidates}
              notes={[
                lostSentence(losses, "After you leave you lose", "and"),
                rejoinSentence(rejoinDomain),
              ]}
            />
            <AlertDialogFooter className="sm:flex-wrap sm:items-center">
              {onDeleteOrganization && (
                <Button
                  type="button"
                  variant="link"
                  className="text-foreground h-auto px-0 underline underline-offset-4 max-sm:order-first sm:mr-auto"
                  onClick={() => {
                    setOpen(false)
                    onDeleteOrganization()
                  }}
                >
                  Delete organization…
                </Button>
              )}
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              {onTransferOwnership && (
                <Button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    onTransferOwnership()
                  }}
                >
                  Transfer ownership…
                </Button>
              )}
            </AlertDialogFooter>
          </>
        ) : (
          <>
            <BadgeOnHookInkArt className="w-50 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
            <AlertDialogHeader className="place-items-start text-left">
              <AlertDialogTitle className="text-lg font-semibold">
                Leave {organization.name}?
              </AlertDialogTitle>
              <AlertDialogDescription>
                You’ll be signed out of {organization.name} right away. Your account and other
                organizations stay as they are.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <LossList losses={losses} />
            <Note
              icon={
                <FileIcon />
              }
            >
              {owned}
            </Note>
            {directory && (
              <Note
                icon={
                  <Building2Icon />
                }
              >
                {directorySentence(directory)}
              </Note>
            )}
            <ReasonField
              id={`${id}-reason`}
              reasons={reasons}
              value={reason}
              onChange={setReason}
              disabled={action.pending}
            />
            <p className="text-muted-foreground m-0 text-[13px]">{rejoinSentence(rejoinDomain)}</p>
            <ErrorText error={action.error} />
            <AlertDialogFooter>
              <AlertDialogCancel disabled={action.pending}>Cancel</AlertDialogCancel>
              <Button
                type="button"
                variant="destructive"
                disabled={!matched || action.pending}
                onClick={() => void leave()}
              >
                {action.pending && (
                  <Loader2Icon className="animate-spin" />
                )}
                Leave organization
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}
