"use client"

import type { ReactNode } from "react"

import { KeyOnceGlassArt } from "../illustrations/key-once-glass-art"
import type { CreatedApiKey } from "../api-kit/types"
import {
  RevealKeyDialog,
} from "../api-keys-kit/reveal-once"
import { FirstRequest, type FirstResponse } from "./first-request"

// Copyright (c) 2026 AuthUI · key-reveal-once 1.0.0 · MIT License · https://authui.pro/license

export interface KeyRevealOnceProps {
  /** The new key, the only time its `secret` exists; null closes the dialog. */
  apiKey: CreatedApiKey | null
  open: boolean
  /** Done: drop the key from your state, it can't be shown again. */
  onDone: () => void
  /** "Save your API key"; after Roll, "Save your new key". */
  title?: string
  description?: ReactNode
  /** The first request's URL, with the key filled in. */
  requestUrl?: string
  /** Sent as `Example-Version` in the first request. */
  apiVersion?: string
  /** What your backend got back trying the key: shown under the request. */
  response?: FirstResponse
  /** A Docs link beside Done. */
  docsHref?: string
  /** BCP 47 locale, default "en-US". */
  locale?: string
}

/**
 * The one time a new API key is shown in full: a dialog without ×, where Escape and clicks
 * outside do nothing. The key wraps (never cut) with Copy; under it what comes next (a .env
 * line, a first request); Done closes it once "I've saved my key" is ticked.
 */
export function KeyRevealOnce({
  apiKey,
  open,
  onDone,
  title = "Save your API key",
  ...props
}: KeyRevealOnceProps) {
  const locale = props.locale ?? "en-US"
  return (
    <RevealKeyDialog
      apiKey={apiKey}
      open={open}
      onDone={onDone}
      title={title}
      picture={<KeyOnceGlassArt className="max-w-full" />}
      description={props.description}
      docsHref={props.docsHref}
    >
      {apiKey && (
        <FirstRequest
          secret={apiKey.secret}
          url={props.requestUrl}
          version={props.apiVersion}
          response={props.response}
          locale={locale}
        />
      )}
    </RevealKeyDialog>
  )
}
