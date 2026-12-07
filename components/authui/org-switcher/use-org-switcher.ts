"use client"

import { useRef, useState } from "react"

import { useControllable } from "../teams-kit/use-controllable"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import {
  PERSONAL,
  showInvitationDeclinedToast,
  showJoinedToast,
  showSwitchedToast,
  type OrgInvitation,
  type SwitcherOrganization,
} from "./org-switcher-data"

// Copyright (c) 2026 AuthUI · shared file 878842b7 · MIT License · https://authui.pro/license

export interface UseOrgSwitcherInput {
  organizations: readonly SwitcherOrganization[]
  /** The current organization's id, or `PERSONAL` (controlled). */
  currentId?: string
  /** Default: the first organization. */
  defaultCurrentId?: string
  onCurrentChange?: (id: string) => void
  /** Switches on your backend (an organization id or `PERSONAL`). Return a `TeamsError` to stay. */
  onSwitch: (id: string) => TeamsResult
  invitations?: readonly OrgInvitation[]
  /** Accepts on your backend; the organization joins the list and becomes current. */
  onAcceptInvitation?: (invitationId: string) => TeamsResult
  onDeclineInvitation?: (invitationId: string) => TeamsResult
  /** Undo in the "Invitation declined" toast. Without it, no Undo. */
  onUndoDecline?: (invitationId: string) => TeamsResult
}

/**
 * The state every org switcher shares: the list (with organizations joined from an invitation),
 * the current one, which one is switching, the pending invitations, and the actions with their
 * toasts. The block keeps it; your backend saves.
 */
export function useOrgSwitcher({
  organizations,
  currentId,
  defaultCurrentId,
  onCurrentChange,
  onSwitch,
  invitations = [],
  onAcceptInvitation,
  onDeclineInvitation,
  onUndoDecline,
}: UseOrgSwitcherInput) {
  const [current, setCurrent] = useControllable(
    currentId,
    defaultCurrentId ?? organizations[0]?.id ?? PERSONAL,
    onCurrentChange,
  )
  const [joined, setJoined] = useState<readonly SwitcherOrganization[]>([])
  const [answered, setAnswered] = useState<readonly string[]>([])
  const [switching, setSwitching] = useState<string | null>(null)
  const switchAction = useTeamsAction()
  const inviteAction = useTeamsAction()
  const attempt = useRef(0)

  const orgs = [
    ...organizations,
    ...joined.filter((org) => !organizations.some((other) => other.id === org.id)),
  ]
  const pendingInvitations = invitations.filter((invitation) => !answered.includes(invitation.id))
  const currentOrg = orgs.find((org) => org.id === current)

  /** Switches; resolves true when it worked (false when it failed or was cancelled). */
  async function switchTo(id: string) {
    if (id === current) return true
    const mine = ++attempt.current
    setSwitching(id)
    const ok = await switchAction.run(() => onSwitch(id))
    if (mine !== attempt.current) return false
    setSwitching(null)
    if (!ok) return false
    setCurrent(id)
    showSwitchedToast(id === PERSONAL ? null : (orgs.find((org) => org.id === id)?.name ?? id))
    return true
  }

  /** Stops waiting for a switch (its result is ignored). */
  function cancelSwitch() {
    attempt.current++
    setSwitching(null)
    switchAction.setError(null)
  }

  async function accept(invitation: OrgInvitation) {
    if (!onAcceptInvitation) return false
    if (!(await inviteAction.run(() => onAcceptInvitation(invitation.id)))) return false
    setAnswered((ids) => [...ids, invitation.id])
    setJoined((list) => [...list, { ...invitation.organization, role: invitation.role }])
    setCurrent(invitation.organization.id)
    showJoinedToast(invitation.organization.name, invitation.role)
    return true
  }

  async function decline(invitation: OrgInvitation) {
    if (!onDeclineInvitation) return false
    if (!(await inviteAction.run(() => onDeclineInvitation(invitation.id)))) return false
    setAnswered((ids) => [...ids, invitation.id])
    showInvitationDeclinedToast(invitation.organization.name, {
      onUndo:
        onUndoDecline &&
        (() => {
          void inviteAction
            .run(() => onUndoDecline(invitation.id))
            .then((ok) => {
              if (ok) setAnswered((ids) => ids.filter((other) => other !== invitation.id))
            })
        }),
    })
    return true
  }

  return {
    orgs,
    current,
    currentOrg,
    switching,
    switchError: switchAction.error,
    switchTo,
    cancelSwitch,
    invitations: pendingInvitations,
    inviteBusy: inviteAction.pending,
    inviteError: inviteAction.error,
    accept,
    decline,
  }
}
