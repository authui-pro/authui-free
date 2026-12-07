import { ChevronLeftIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { ErrorText } from "../teams-kit/error-text"
import { formatDate, type DateFormat } from "../teams-kit/format"
import { MemberAvatar } from "../teams-kit/member-avatar"
import { OrgAvatar } from "../teams-kit/org-avatar"
import { roleLabel } from "../teams-kit/roles"
import type { TeamsError } from "../teams-kit/teams-error"
import { orgMeta, type OrgInvitation } from "./org-switcher-data"

// Copyright (c) 2026 AuthUI · shared file 23330f2b · MIT License · https://authui.pro/license

/**
 * "Invitations": each pending invitation to another organization (who invited you, as what,
 * until when) with Decline and Accept. `onBack` adds a back arrow (inside a menu or palette).
 */
export function InvitationsPanel({
  invitations,
  onAccept,
  onDecline,
  busy = false,
  error,
  onBack,
  format,
  className,
}: {
  invitations: readonly OrgInvitation[]
  onAccept: (invitation: OrgInvitation) => void
  onDecline: (invitation: OrgInvitation) => void
  busy?: boolean
  error?: TeamsError | null
  onBack?: () => void
  format?: DateFormat
  className?: string
}) {
  return (
    <div className={cn("grid gap-3", className)}>
      <div className="flex items-center gap-2">
        {onBack && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Back to organizations"
            onClick={onBack}
          >
            <ChevronLeftIcon />
          </Button>
        )}
        <p className="m-0 flex-1 text-sm font-semibold">Invitations</p>
        <Badge variant="outline" className="tabular-nums">
          {invitations.length}
        </Badge>
      </div>
      {invitations.length === 0 ? (
        <p className="text-muted-foreground m-0 py-4 text-center text-sm">No pending invitations</p>
      ) : (
        <ul className="m-0 grid list-none gap-2 p-0">
          {invitations.map((invitation) => {
            const meta = orgMeta(invitation.organization, { plan: true, members: true })
            return (
              <li key={invitation.id} className="bg-card grid gap-3 rounded-lg border p-3">
                <div className="flex items-center gap-3">
                  <OrgAvatar org={invitation.organization} size="lg" />
                  <span className="grid min-w-0">
                    <span className="truncate text-sm font-medium">
                      {invitation.organization.name}
                    </span>
                    {meta && <span className="text-muted-foreground text-xs">{meta}</span>}
                  </span>
                </div>
                <p className="text-muted-foreground m-0 flex items-start gap-2 text-xs">
                  {invitation.invitedBy && (
                    <MemberAvatar person={invitation.invitedBy} size="xs" className="flex-none" />
                  )}
                  <span>
                    {invitation.invitedBy ? `${invitation.invitedBy.name} invited` : "Invited"} you
                    as {roleLabel(invitation.role)}
                    {invitation.expiresAt && (
                      <> · expires {formatDate(invitation.expiresAt, format)}</>
                    )}
                  </span>
                </p>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={busy}
                    onClick={() => onDecline(invitation)}
                  >
                    Decline
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => onAccept(invitation)}
                  >
                    Accept
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <ErrorText error={error ?? null} />
    </div>
  )
}
