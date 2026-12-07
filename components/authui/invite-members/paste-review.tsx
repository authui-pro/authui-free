import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

import { formatDay, type DateFormat } from "../teams-kit/format"
import { MailAvatar, MemberAvatar } from "../teams-kit/member-avatar"
import { roleLabel } from "../teams-kit/roles"
import { StatusBadge } from "../teams-kit/status-badge"
import type { Role } from "../teams-kit/types"
import type { CheckedAddress } from "./invite-members-data"
import { RoleMenu } from "../teams-kit/role-menu"

// Copyright (c) 2026 AuthUI · invite-members 1.0.0 · MIT License · https://authui.pro/license

/**
 * "Paste a list": a monospace box for addresses from a spreadsheet or an email, and below it
 * what each one is: Ready (with its role, or a role menu per person), Already a member,
 * already invited (Resend), listed twice, or not an email (skipped).
 */
export function PasteReview({
  id,
  text,
  onTextChange,
  addresses,
  roleOf,
  onRoleChange,
  onResend,
  resending,
  disabled = false,
  format,
}: {
  id: string
  text: string
  onTextChange: (text: string) => void
  addresses: readonly CheckedAddress[]
  roleOf: (email: string) => Role
  /** Gives each ready address its own role menu. */
  onRoleChange?: (email: string, role: Role) => void
  onResend?: (email: string) => void
  resending?: string | null
  disabled?: boolean
  format?: DateFormat
}) {
  return (
    <div className="grid min-w-0 gap-3">
      <label htmlFor={id} className="sr-only">
        Addresses
      </label>
      <Textarea
        id={id}
        value={text}
        disabled={disabled}
        rows={3}
        spellCheck={false}
        placeholder="lucas@example.com, emma@studio.design…"
        onChange={(event) => onTextChange(event.target.value)}
        className="min-h-20 font-mono text-[13px]"
      />
      {addresses.length > 0 && (
        <ul aria-label="What we found" className="m-0 list-none divide-y rounded-lg border p-0">
          {addresses.map((address, index) => {
            const ready = address.status === "new"
            const line =
              address.status === "new"
                ? onRoleChange
                  ? "Will invite as"
                  : `Will invite · ${roleLabel(roleOf(address.email))}`
                : address.status === "member"
                  ? [address.person?.name, address.role && roleLabel(address.role)]
                      .filter(Boolean)
                      .join(" · ")
                  : address.status === "invited"
                    ? [
                        address.invitation?.invitedBy &&
                          `Invited by ${address.invitation.invitedBy}`,
                        address.invitation?.sentAt !== undefined &&
                          `on ${formatDay(address.invitation.sentAt, format)}`,
                      ]
                        .filter(Boolean)
                        .join(" ") || "Already invited"
                    : address.status === "duplicate"
                      ? "Listed twice"
                      : "Skipped"
            return (
              <li
                key={`${address.email}-${String(index)}`}
                className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5"
              >
                {address.person ? (
                  <MemberAvatar person={address.person} size="sm" />
                ) : (
                  <MailAvatar size="sm" />
                )}
                <div className="grid min-w-0 flex-1 leading-snug">
                  <span className="truncate text-sm font-medium">{address.email}</span>
                  <span className="text-muted-foreground text-[13px]">{line}</span>
                </div>
                {ready && onRoleChange && (
                  <RoleMenu
                    size="sm"
                    ariaLabel={`Role for ${address.email}`}
                    label={`Role for ${address.email}`}
                    value={roleOf(address.email)}
                    onChange={(role) => onRoleChange(address.email, role)}
                    disabled={disabled}
                    align="end"
                    className="w-28"
                  />
                )}
                {ready ? (
                  <StatusBadge tone="on">Ready</StatusBadge>
                ) : address.status === "member" ? (
                  <StatusBadge tone="warn">Already a member</StatusBadge>
                ) : address.status === "invited" ? (
                  onResend ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={disabled || resending === address.email}
                      onClick={() => onResend(address.email)}
                    >
                      {resending === address.email ? "Resending…" : "Resend"}
                    </Button>
                  ) : (
                    <StatusBadge tone="info">Invited</StatusBadge>
                  )
                ) : address.status === "duplicate" ? (
                  <StatusBadge tone="off">Duplicate</StatusBadge>
                ) : (
                  <StatusBadge tone="fail">Not an email</StatusBadge>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
