"use client"

import { useId, type ReactNode } from "react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import { ErrorText } from "../api-kit/error-text"
import { formatCount } from "../api-kit/format"
import { formatRelative } from "../api-kit/format"
import { KeyPrefix } from "../api-kit/status-badge"
import type { ApiKey } from "../api-kit/types"
import type { ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"
import { RevokeButton, useRevoke } from "../api-keys-kit/revoke-parts"
import { TypedConfirm } from "../api-keys-kit/revoke-parts"
import { KeyBlockedTonalArt } from "../illustrations/key-blocked-tonal-art"

// Copyright (c) 2026 AuthUI · revoke-key-brief 1.0.0 · MIT License · https://authui.pro/license

export interface RevokeKeyBriefProps {
  apiKey: Pick<ApiKey, "name" | "prefix" | "last4" | "lastUsedAt" | "lastUsedIp">
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Revokes the key on your backend. Return an `ApiError` (or throw) to keep the dialog open. */
  onRevoke: () => ApiResult
  /** After a successful revoke (the dialog has closed). */
  onRevoked?: () => void
  /** What stops working, in your words. Default: anything using the key gets 401 right away. */
  consequence?: ReactNode
  /** Requests in the last 7 days. */
  requests7d: number
  /** Where they came from, busiest first. */
  ips: readonly { ip: string; requests: number }[]
  /** "Now" for relative times, Unix seconds (default the clock at mount). */
  now?: number
  locale?: string
}

const TYPED_CONFIRM = true

/**
 * A compact, centered "Revoke key" confirmation with a picture: the consequence in one line, a
 * few facts so a busy key isn't revoked by accident
 * , and the key's name typed before Revoke
 * . Controlled: open it from a row menu or a danger zone.
 */
export function RevokeKeyBrief(props: RevokeKeyBriefProps) {
  const { apiKey, locale = "en-US" } = props
  const id = useId()
  const revoking = useRevoke({
    name: apiKey.name,
    typedConfirm: TYPED_CONFIRM,
    onOpenChange: props.onOpenChange,
    onRevoke: props.onRevoke,
    onRevoked: props.onRevoked,
  })
  const { pending, change } = revoking
  const now = useNow(props.now)
  const lastUsed = apiKey.lastUsedAt ? formatRelative(apiKey.lastUsedAt, { now, locale }) : "Never"

  return (
    <AlertDialog open={props.open} onOpenChange={change}>
      <AlertDialogContent className="gap-4 sm:max-w-[25rem]">
        <KeyBlockedTonalArt className="justify-self-center [&_svg]:h-24 [&_svg]:w-auto" />
        <AlertDialogHeader className="place-items-center! text-center!">
          <AlertDialogTitle className="text-lg font-semibold">
            Revoke “{apiKey.name}”?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {props.consequence ?? (
              <>
                Anything using <KeyPrefix prefix={apiKey.prefix} last4={apiKey.last4} /> gets{" "}
                <span className="text-foreground font-medium">401 Unauthorized</span> right away.
                You can’t undo this.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="divide-y rounded-lg border text-left text-[13px]">
          <div className="flex justify-between gap-3 px-3 py-2">
            <span className="text-muted-foreground">Requests, last 7 days</span>
            <span className="tabular-nums">{formatCount(props.requests7d, locale)}</span>
          </div>
          {props.ips.length > 0 && (
            <div className="flex justify-between gap-3 px-3 py-2">
              <span className="text-muted-foreground">
                From {props.ips.length} {props.ips.length === 1 ? "IP" : "IPs"}
              </span>
              <span className="grid text-right font-mono text-xs tabular-nums">
                {props.ips.map((row) => (
                  <span key={row.ip}>
                    {row.ip} · {formatCount(row.requests, locale)}
                  </span>
                ))}
              </span>
            </div>
          )}
          <div className="flex justify-between gap-3 px-3 py-2">
            <span className="text-muted-foreground">Last used</span>
            <span>{lastUsed}</span>
          </div>
        </div>
        <TypedConfirm
          id={`${id}-confirm`}
          name={apiKey.name}
          value={revoking.typed}
          onChange={revoking.setTyped}
          matched={revoking.matched}
          disabled={pending}
          className="text-left"
        />
        <ErrorText error={revoking.error} className="text-left" />
        <div className="grid gap-2">
          <RevokeButton
            pending={pending}
            disabled={!revoking.matched}
            onClick={() => void revoking.revoke()}
            className="w-full"
          />
          <AlertDialogCancel disabled={pending} className="w-full">
            Cancel
          </AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
}
