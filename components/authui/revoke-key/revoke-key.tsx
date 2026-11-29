"use client"

import { RevokeKeyDialog, type RevokeKeyDialogProps } from "../api-keys-kit/revoke-key-dialog"
import type { KeyUsage } from "../api-keys-kit/revoke-key-dialog"

// Copyright (c) 2026 AuthUI · revoke-key 1.0.0 · MIT License · https://authui.pro/license

export type { KeyUsage } from "../api-keys-kit/revoke-key-dialog"

export type RevokeKeyProps = Omit<RevokeKeyDialogProps, "typedConfirm" | "usage" | "onRoll"> & {
  /** The key's last 7 days: requests per day, IPs, most used endpoints. */
  usage: KeyUsage
}

const TYPED_CONFIRM = true

/**
 * Confirms revoking an API key and says what breaks: anything using it gets 401 right away
 * , with its last 7 days (requests, IPs, most used endpoints) so a busy key isn't revoked by
 * accident
 * . Controlled: open it from your keys table's row menu or the key page.
 */
export function RevokeKey(props: RevokeKeyProps) {
  return <RevokeKeyDialog {...props} typedConfirm={TYPED_CONFIRM} />
}
