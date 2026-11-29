import type { WebhookEndpoint } from "../api-kit/types"

// Copyright (c) 2026 AuthUI · shared file cdb44f3b · MIT License · https://authui.pro/license

/** What the add / edit forms send to your backend. */
export interface EndpointFormValues {
  url: string
  description: string
  /** `["*"]` = all events, including future ones. */
  events: readonly string[]
  /** The API version its payloads use; undefined = the account's version. */
  apiVersion?: string
}

/** An endpoint right after it was saved: the only time `secret` (the whole whsec_) exists. */
export interface CreatedWebhookEndpoint extends WebhookEndpoint {
  secret: string
}

/** An API version a payload can be pinned to: "2026-10-01". */
export interface PayloadVersion {
  id: string
  /** "your version", "latest". */
  note?: string
}

/** Why a URL can't be an endpoint, in a sentence; null when it can. */
export function checkEndpointUrl(value: string): string | null {
  const url = value.trim()
  if (url === "") return "Enter the URL we should send events to."
  if (/^http:\/\//i.test(url)) return "Use an https:// URL"
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== "https:") return "Use an https:// URL"
    if (!parsed.hostname.includes(".")) return "Enter a public host, e.g. hooks.example.com."
  } catch {
    return "Enter a full URL, e.g. https://hooks.example.com/webhooks."
  }
  return null
}
