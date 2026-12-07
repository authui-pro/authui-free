import { LogOutIcon, ArrowLeftRightIcon, ChevronDownIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { AccountSignpostPencilArt } from "../illustrations/account-signpost-pencil-art"
import { MemberAvatar } from "../teams-kit/member-avatar"
import type { Role } from "../teams-kit/types"
import { asRole, endSentence, type SignedInAccount } from "./accept-invitation-data"
import { InvitationResult } from "./invitation-result"

// Copyright (c) 2026 AuthUI · shared file 3a19bf7c · MIT License · https://authui.pro/license

/** One account row: avatar, the address over a muted line, an optional badge. */
function AccountRow({
  account,
  detail,
  badge,
  dashed = false,
}: {
  account: SignedInAccount
  detail: string
  badge?: string
  dashed?: boolean
}) {
  return (
    <div
      className={cn(
        "flex w-full min-w-0 items-center gap-3 rounded-lg border p-3 text-left",
        dashed && "border-dashed",
      )}
    >
      <MemberAvatar
        person={{ name: account.name ?? account.email, avatarUrl: account.avatarUrl }}
      />
      <span className="grid min-w-0 flex-1 leading-snug">
        <span className="text-foreground truncate text-sm font-medium">{account.email}</span>
        <span className="text-muted-foreground truncate text-[13px]">{detail}</span>
      </span>
      {badge && <Badge variant="secondary">{badge}</Badge>}
    </div>
  )
}

/**
 * "This invitation is for another account": the signpost sketch, who was invited, the current
 * account (`current`, leave out to hide it) → the invited one, Sign out / Switch to the invited
 * address. Accepting needs the right account first.
 */
export function OtherAccountView({
  organizationName,
  inviterName,
  invited,
  role,
  roleNote,
  current,
  invitedDetail,
  validUntil,
  onSignOut,
  onSwitch,
}: {
  organizationName: string
  inviterName: string
  /** The invited address (and its picture, when that account is known). */
  invited: SignedInAccount
  role: Role
  /** "Members use the app and create projects." */
  roleNote?: string
  current?: SignedInAccount
  /** "to Example Inc. · 12 members" after "Invited". */
  invitedDetail?: string
  /** "Dec 4, 2026". */
  validUntil?: string
  onSignOut?: () => void
  onSwitch?: () => void
}) {
  return (
    <InvitationResult
      art={
        <AccountSignpostPencilArt className="w-50 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
      }
      title="This invitation is for another account"
      actions={
        (onSignOut || onSwitch) && (
          <>
            {onSignOut && (
              <Button type="button" variant="outline" onClick={onSignOut}>
                <LogOutIcon />
                Sign out
              </Button>
            )}
            {onSwitch && (
              <Button type="button" onClick={onSwitch} className="min-w-0">
                <ArrowLeftRightIcon />
                <span className="truncate">Switch to {invited.email}</span>
              </Button>
            )}
          </>
        )
      }
      body={
        <div className="grid justify-items-center gap-2">
          {current && (
            <>
              <AccountRow
                account={current}
                detail="You’re signed in with this account"
                badge="Current"
              />
              <ChevronDownIcon className="text-muted-foreground size-4" />
            </>
          )}
          <AccountRow
            account={invited}
            detail={invitedDetail ? `Invited ${invitedDetail}` : "Invited"}
            dashed
          />
        </div>
      }
      footer={
        validUntil && (
          <p className="text-muted-foreground m-0 text-[13px]">
            The invitation stays valid until {validUntil}.
          </p>
        )
      }
    >
      {inviterName} invited <span className="text-foreground font-medium">{invited.email}</span> to{" "}
      {organizationName} as {endSentence(asRole(role))}
      {roleNote && <> {roleNote}</>} Switch accounts to accept it.
    </InvitationResult>
  )
}
