"use client"

import { useState } from "react"

import type { WebhookEndpoint } from "../api-kit/types"
import { useApiAction, type ApiResult } from "../api-kit/use-api-action"
import {
  DeleteEndpointDialog,
  DisableEndpointDialog,
  EnableEndpointDialog,
  type EnableChoice,
} from "./endpoint-dialogs"

// Copyright (c) 2026 AuthUI · shared file 77636602 · MIT License · https://authui.pro/license

/** The dialogs a list of endpoints opens from a row or card. */
export type EndpointDialogKind = "disable" | "enable" | "delete"

/** What the dialogs do; a dialog opens only when its action is given. */
export interface EndpointDialogActions<E extends WebhookEndpoint> {
  /** Turns the endpoint off; new events are kept 7 days. */
  onDisable?: (endpoint: E) => ApiResult
  /** Turns a disabled endpoint back on: send or skip what piled up, maybe a test event first. */
  onEnable?: (endpoint: E, choice: EnableChoice) => ApiResult
  onDelete?: (endpoint: E) => ApiResult
}

/**
 * The Disable, Enable and Delete dialogs of a list of endpoints, one open at a time: `open(kind,
 * endpoint)` shows one, `element` renders it (put it anywhere in the block). `enableNow` turns an
 * endpoint on without asking (pending events are sent); `enabling` is that action's state.
 * `testFirst` adds "Send a test event first" to Enable; `now` (Unix seconds) dates the Disable
 * dialog's "kept until".
 */
export function useEndpointDialogs<E extends WebhookEndpoint>(
  actions: EndpointDialogActions<E>,
  {
    testFirst = false,
    now,
    locale = "en-US",
  }: { testFirst?: boolean; now?: number; locale?: string } = {},
) {
  const [dialog, setDialog] = useState<{ kind: EndpointDialogKind; endpoint: E } | null>(null)
  const [enablingId, setEnablingId] = useState<string | null>(null)
  const enabling = useApiAction()
  const close = (open: boolean) => {
    if (!open) setDialog(null)
  }

  const element = dialog && (
    <>
      {dialog.kind === "disable" && actions.onDisable && (
        <DisableEndpointDialog
          endpoint={dialog.endpoint}
          open
          onOpenChange={close}
          onDisable={() => actions.onDisable?.(dialog.endpoint)}
          now={now}
          locale={locale}
        />
      )}
      {dialog.kind === "enable" && actions.onEnable && (
        <EnableEndpointDialog
          endpoint={dialog.endpoint}
          open
          onOpenChange={close}
          onEnable={(choice) => actions.onEnable?.(dialog.endpoint, choice)}
          testFirst={testFirst}
          locale={locale}
        />
      )}
      {dialog.kind === "delete" && actions.onDelete && (
        <DeleteEndpointDialog
          endpoint={dialog.endpoint}
          open
          onOpenChange={close}
          onDelete={() => actions.onDelete?.(dialog.endpoint)}
          locale={locale}
        />
      )}
    </>
  )

  return {
    open: (kind: EndpointDialogKind, endpoint: E) => setDialog({ kind, endpoint }),
    enableNow: (endpoint: E) => {
      setEnablingId(endpoint.id)
      void enabling.run(() => actions.onEnable?.(endpoint, { pending: "send", sendTest: false }))
    },
    enabling: { id: enablingId, pending: enabling.pending, error: enabling.error },
    element,
  }
}
