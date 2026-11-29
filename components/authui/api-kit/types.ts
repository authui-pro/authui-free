// Copyright (c) 2026 AuthUI · shared file e36b6f4c · MIT License · https://authui.pro/license

export type Environment = "test" | "live"

/** What a key may do with one resource. */
export type ScopeLevel = "none" | "read" | "write"

/** A resource a key can be scoped to ("projects", "audit_logs"…). */
export interface ApiScope {
  id: string
  /** Plain words next to the technical name: "Projects". */
  label: string
  description?: string
  /** The levels this resource offers (default all three; e.g. events: none and read only). */
  levels?: readonly ScopeLevel[]
}

/** A key's level per resource id. A resource left out is "none". */
export type KeyScopes = Readonly<Record<string, ScopeLevel>>

/** How a key's scopes read in one word: Full access, Read-only, Custom. */
export type KeyAccess = "full" | "read" | "custom"

export type KeyStatus = "active" | "expired" | "revoked"

/**
 * A stored API key. Your backend keeps only a hash: after the reveal-once moment the blocks show
 * `prefix` + `last4` ("sk_live_…a91f") and never the full key.
 */
export interface ApiKey {
  id: string
  name: string
  /** "sk_live_" / "sk_test_". */
  prefix: string
  last4: string
  environment: Environment
  access: KeyAccess
  scopes?: KeyScopes
  createdAt: number
  /** Who created it: "Jordan Doe". */
  createdBy?: string
  lastUsedAt?: number | null
  lastUsedIp?: string | null
  /** null = never expires. */
  expiresAt?: number | null
  revokedAt?: number | null
  revokedBy?: string
  /** Requests in the last 30 days. */
  requests30d?: number
}

/** A key right after it was created or rolled: the only time `secret` (the full key) exists. */
export interface CreatedApiKey extends ApiKey {
  secret: string
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

/** Headers in the order they were sent. */
export type HttpHeaders = readonly (readonly [name: string, value: string])[]

/** An endpoint's state: Active, Retrying (some deliveries wait for a retry), Failing, Disabled. */
export type EndpointStatus = "active" | "retrying" | "failing" | "disabled"

export interface WebhookEndpoint {
  id: string
  url: string
  description?: string
  status: EndpointStatus
  /** Event types it receives ("invoice.paid"); `["*"]` = all. */
  events: readonly string[]
  /** API version its payloads use, when it pins its own. */
  apiVersion?: string
  /** Delivered share of the last 30 days (0–1). */
  successRate?: number
  p95Ms?: number
  /** Failed attempts in a row (auto-disable after `disableAfter`). */
  consecutiveFailures?: number
  disableAfter?: number
  failingSince?: number | null
  disabledAt?: number | null
  /** Events kept while disabled, and until when. */
  pendingCount?: number
  keptUntil?: number | null
  lastDeliveryAt?: number | null
  /** Status code of the last attempt; null = no response. */
  lastStatusCode?: number | null
  /** Last 4 of the signing secret ("whsec_…Jq8w"). */
  secretLast4?: string
  createdAt: number
}

/** An event type an endpoint can subscribe to. */
export interface WebhookEventType {
  /** "invoice.paid". */
  type: string
  /** "invoice" (the part before the dot by default). */
  group?: string
  description: string
  /** A sample `data.object`. */
  example?: unknown
  deprecated?: boolean
}

/** One event as delivered: `created` is always Unix seconds. */
export interface WebhookEvent {
  /** "evt_01JD8X4K2M9QF7". */
  id: string
  type: string
  created: number
  livemode: boolean
  apiVersion?: string
  data: unknown
}

export type DeliveryStatus = "delivered" | "retrying" | "failed" | "pending"

/** One try of a delivery: attempt `n` of `MAX_ATTEMPTS`. */
export interface DeliveryAttempt {
  n: number
  at: number
  /** HTTP status; null = no response (timeout, DNS, TLS). */
  statusCode: number | null
  durationMs?: number
  /** Why it failed without a response: "Timed out after 15 s". */
  error?: string
  /** "auto" = the retry schedule, "manual" = Resend now. */
  trigger?: "auto" | "manual"
  responseHeaders?: HttpHeaders
  responseBody?: string
}

export interface Delivery {
  /** "msg_2Nf8sQk1". */
  id: string
  eventId: string
  eventType: string
  endpointId: string
  endpointUrl?: string
  status: DeliveryStatus
  attempts: readonly DeliveryAttempt[]
  /** null when no retry is planned. */
  nextAttemptAt?: number | null
  createdAt: number
  /** A test event (carries `Example-Test: true`). */
  test?: boolean
  requestHeaders?: HttpHeaders
  payload?: unknown
}

/** One API request in the logs. */
export interface RequestLog {
  /** "req_8KdP2x". */
  id: string
  at: number
  method: HttpMethod
  /** "/v1/projects". */
  path: string
  status: number
  durationMs: number
  environment: Environment
  keyId?: string
  keyName?: string
  keyPrefix?: string
  keyLast4?: string
  ip?: string
  userAgent?: string
  apiVersion?: string
  requestHeaders?: HttpHeaders
  requestBody?: unknown
  responseHeaders?: HttpHeaders
  responseBody?: unknown
  error?: { type: string; message: string }
}

/** A request your inbound webhook URL received ("ibr_5Qm2Kx"). */
export interface InboundRequest {
  id: string
  at: number
  method: HttpMethod
  path?: string
  /** What your URL answered. */
  status: number
  sizeBytes: number
  sourceIp?: string
  contentType?: string
  /** Signature checked: true / false; undefined = not signed. */
  verified?: boolean
  headers: HttpHeaders
  body: string
}

/** One bucket of a usage chart: starts at `at`, lasts a day or an hour. */
export interface UsagePoint {
  at: number
  requests: number
  /** 4xx + 5xx; or split them with the two below. */
  errors?: number
  clientErrors?: number
  serverErrors?: number
}

/** A period's quota: 82,400 of 100,000, resets on `periodEnd`. */
export interface UsageQuota {
  used: number
  limit: number
  periodStart: number
  periodEnd: number
}

/** A rate limit window: 64 of 100 this minute, resets at `resetAt`. */
export interface RateLimitWindow {
  window: "second" | "minute" | "hour" | "day" | "month"
  limit: number
  used: number
  resetAt: number
  /** Requests rejected with 429 in the current window. */
  rejected?: number
}

/** A dated API version: "2026-10-01". */
export interface ApiVersion {
  id: string
  releasedAt: number
  /** Breaking changes it brings, one short line each. */
  changes?: readonly string[]
}

/** A CLI or MCP client connected with the device flow. */
export interface ConnectedClient {
  id: string
  /** "example-cli". */
  name: string
  /** "jordan-laptop". */
  device: string
  kind?: "cli" | "mcp"
  createdAt: number
  lastUsedAt?: number | null
}

/** One delivery = 1 try + 5 retries. */
export const MAX_ATTEMPTS = 6

/** Waits before attempts 2–6, in seconds: 1 min, 5 min, 30 min, 2 h, 8 h. */
export const RETRY_DELAYS: readonly number[] = [60, 300, 1800, 7200, 28800]

/** A 2xx within this time counts as delivered. */
export const RESPONSE_TIMEOUT_MS = 15000

/** Failed attempts in a row before an endpoint is disabled (or 3 days without a success). */
export const AUTO_DISABLE_AFTER = 20
