"use client"

import type { ReactNode } from "react"

import { PlusIcon, CirclePauseIcon, WebhookIcon, TriangleAlertIcon, SendIcon, PowerIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import { EndpointUnpluggedPencilArt } from "../illustrations/endpoint-unplugged-pencil-art"
import { DayBars, DayBarsLegend, type BarState, type DayBar } from "../api-kit/day-bars"
import { formatCount, formatDate, formatDay, formatMs, formatPercent } from "../api-kit/format"
import { formatDuration } from "../api-kit/format"
import { EndpointStatusBadge, HttpStatus } from "../api-kit/status-badge"
import { ErrorText } from "../api-kit/error-text"
import { AUTO_DISABLE_AFTER, type WebhookEndpoint } from "../api-kit/types"
import { MAX_ATTEMPTS } from "../api-kit/types"
import type { ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"
import { useEndpointDialogs } from "../api-webhooks-kit/endpoint-dialog-host"
import type { EnableChoice } from "../api-webhooks-kit/endpoint-dialogs"
import { EndpointMenu, type EndpointMenuAction } from "../api-webhooks-kit/endpoint-menu"

// Copyright (c) 2026 AuthUI · webhook-endpoint-cards 1.0.0 · MIT License · https://authui.pro/license

/** One endpoint and the numbers its card shows. */
export interface WebhookEndpointCard extends WebhookEndpoint {
  /** Deliveries in the last 30 days. */
  delivered30d?: number
  /** One bar per day of the last 30, oldest first: ok ≥ 97% delivered, partial, failed, none. */
  days?: readonly (BarState | DayBar)[]
  /** The attempt the failing delivery is on (of 6) and when the next one runs (Unix seconds). */
  currentAttempt?: number
  nextAttemptAt?: number | null
}

export interface WebhookEndpointCardsProps {
  endpoints: readonly WebhookEndpointCard[]
  /** Opens your Add endpoint form (the add-webhook-endpoint dialog). */
  onAdd?: () => void
  /** Opens the failing endpoint's deliveries ("View failures"). */
  onViewFailures?: (endpoint: WebhookEndpointCard) => void
  /** Opens your Send test event dialog: the card menu and a disabled card's button. */
  onSendTest?: (endpoint: WebhookEndpointCard) => void
  onEdit?: (endpoint: WebhookEndpointCard) => void
  /** Opens the endpoint's signing secret (a sheet or its page). */
  onSigningSecret?: (endpoint: WebhookEndpointCard) => void
  /** Turns a disabled endpoint back on: send or skip what piled up, maybe a test event first. */
  onEnable?: (endpoint: WebhookEndpointCard, choice: EnableChoice) => ApiResult
  /** Turns the endpoint off; new events are kept 7 days. */
  onDisable?: (endpoint: WebhookEndpointCard) => ApiResult
  onDelete?: (endpoint: WebhookEndpointCard) => ApiResult
  /** Members who can't change webhooks see the cards without Add, menus or Enable. */
  canManage?: boolean
  /** Failed attempts in a row before an endpoint turns off (it also does after 3 days). */
  disableAfter?: number
  /** Unix seconds; default the current time. */
  now?: number
  /** Default "en-US". */
  locale?: string
  className?: string
}

/** The card menu's actions, in order. */
const ACTIONS: readonly EndpointMenuAction[] = ["edit", "test", "secret", "disable", "delete"]

/** The URL as people name it: no scheme. */
const shortUrl = (url: string) => url.replace(/^[a-z]+:\/\//i, "")

/** A number with its caption above: "Success 99.2%". */
function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 justify-items-start gap-0.5">
      <span className="text-muted-foreground text-[13px] whitespace-nowrap">{label}</span>
      {children}
    </div>
  )
}

/**
 * One health card per webhook endpoint: success, delivered and p95 over 30 days with daily bars;
 * a failing endpoint says which attempt it is on and when it turns off; a disabled one shows its
 * pending events with Send test event and Enable, which asks what to do with them.
 */
export function WebhookEndpointCards({
  endpoints,
  onAdd,
  canManage = true,
  disableAfter = AUTO_DISABLE_AFTER,
  now: nowProp,
  locale = "en-US",
  className,
  ...actions
}: WebhookEndpointCardsProps) {
  const now = useNow(nowProp)
  const dialogs = useEndpointDialogs(actions, {
    testFirst: !!actions.onSendTest,
    now,
    locale,
  })
  const { enabling } = dialogs

  const enable = (endpoint: WebhookEndpointCard) => {
    if ((endpoint.pendingCount ?? 0) > 0 || actions.onSendTest) {
      dialogs.open("enable", endpoint)
      return
    }
    dialogs.enableNow(endpoint)
  }

  return (
    <section className={cn("grid w-full gap-3 text-sm", className)}>
      <header className="mb-1 flex flex-wrap items-end gap-3">
        <div className="grid min-w-0 flex-1 gap-1">
          <h2 className="text-xl font-semibold tracking-tight">Webhook endpoints</h2>
          <p className="text-muted-foreground">
            {formatCount(endpoints.length, locale)}{" "}
            {endpoints.length === 1 ? "endpoint" : "endpoints"} · success over the last 30 days
          </p>
        </div>
        {canManage && onAdd && (
          <Button onClick={onAdd}>
            <PlusIcon />
            Add endpoint
          </Button>
        )}
      </header>

      {endpoints.length === 0 && (
        <p className="text-muted-foreground rounded-xl border border-dashed p-6 text-center">
          No endpoints yet. Add a URL to start receiving events.
        </p>
      )}

      {endpoints.map((endpoint) => {
        const off = endpoint.status === "disabled"
        const failing = endpoint.status === "failing" || endpoint.status === "retrying"
        const events = endpoint.events.includes("*")
          ? "all events"
          : `${formatCount(endpoint.events.length, locale)} ${endpoint.events.length === 1 ? "event" : "events"}`
        const pending = endpoint.pendingCount ?? 0
        return (
          <article
            key={endpoint.id}
            className="bg-card grid gap-4 rounded-xl border p-6 shadow-xs"
            aria-label={shortUrl(endpoint.url)}
          >
            <div className="flex items-center gap-3">
              <span className="bg-muted grid size-9 flex-none place-items-center rounded-lg [&_svg]:size-4">
                {off ? (
                  <CirclePauseIcon />
                ) : (
                  <WebhookIcon />
                )}
              </span>
              <div className="grid min-w-0 flex-1">
                <span
                  className={cn(
                    "truncate font-mono text-sm font-medium",
                    off && "text-muted-foreground",
                  )}
                >
                  {shortUrl(endpoint.url)}
                </span>
                <span className="text-muted-foreground truncate text-[13px]">
                  {endpoint.description ? `${endpoint.description} · ${events}` : events}
                </span>
              </div>
              <EndpointStatusBadge status={endpoint.status} />
              {canManage && (
                <EndpointMenu
                  endpoint={endpoint}
                  actions={ACTIONS}
                  onEdit={actions.onEdit && (() => actions.onEdit?.(endpoint))}
                  onSendTest={actions.onSendTest && (() => actions.onSendTest?.(endpoint))}
                  onSigningSecret={
                    actions.onSigningSecret && (() => actions.onSigningSecret?.(endpoint))
                  }
                  onDisable={actions.onDisable && (() => dialogs.open("disable", endpoint))}
                  onEnable={actions.onEnable && (() => enable(endpoint))}
                  onDelete={actions.onDelete && (() => dialogs.open("delete", endpoint))}
                />
              )}
            </div>

            {!off && (
              <div className="grid grid-cols-[repeat(3,minmax(0,88px))_1fr] items-end gap-4">
                <Stat label="Success">
                  <b className="text-base font-semibold tabular-nums">
                    {endpoint.successRate === undefined
                      ? "—"
                      : formatPercent(endpoint.successRate, locale)}
                  </b>
                </Stat>
                {failing ? (
                  <>
                    <Stat label="Failed in a row">
                      <b className="text-base font-semibold text-red-700 tabular-nums dark:text-red-400">
                        {formatCount(endpoint.consecutiveFailures ?? 0, locale)} of{" "}
                        {formatCount(endpoint.disableAfter ?? disableAfter, locale)}
                      </b>
                    </Stat>
                    <Stat label="Last response">
                      <HttpStatus code={endpoint.lastStatusCode ?? null} />
                    </Stat>
                  </>
                ) : (
                  <>
                    <Stat label="Delivered">
                      <b className="text-base font-semibold tabular-nums">
                        {endpoint.delivered30d === undefined
                          ? "—"
                          : formatCount(endpoint.delivered30d, locale)}
                      </b>
                    </Stat>
                    <Stat label="p95">
                      <b className="text-base font-semibold tabular-nums">
                        {endpoint.p95Ms === undefined ? "—" : formatMs(endpoint.p95Ms, locale)}
                      </b>
                    </Stat>
                  </>
                )}
                {endpoint.days && endpoint.days.length > 0 && (
                  <DayBars
                    days={endpoint.days}
                    size="d30"
                    label={`Last ${String(endpoint.days.length)} days`}
                    className="justify-self-end"
                  />
                )}
              </div>
            )}

            {failing && (endpoint.consecutiveFailures ?? 0) > 0 && (
              <div
                role="status"
                className="flex flex-wrap items-center gap-3 rounded-lg border border-red-700/25 bg-red-500/10 px-4 py-3 text-[13px] dark:border-red-400/25 dark:bg-red-500/15"
              >
                <TriangleAlertIcon className="size-4 flex-none text-red-700 dark:text-red-400" />
                <p className="m-0 min-w-0 flex-1">
                  {endpoint.currentAttempt !== undefined && (
                    <b className="font-semibold tabular-nums">
                      Attempt {endpoint.currentAttempt} of {MAX_ATTEMPTS}
                      {endpoint.nextAttemptAt
                        ? ` · next in ${formatDuration(endpoint.nextAttemptAt - now)}.`
                        : "."}{" "}
                    </b>
                  )}
                  {formatCount(endpoint.consecutiveFailures ?? 0, locale)} of{" "}
                  {formatCount(endpoint.disableAfter ?? disableAfter, locale)} failed in a row —
                  turns off at {formatCount(endpoint.disableAfter ?? disableAfter, locale)} or after
                  3 days.
                </p>
                {actions.onViewFailures && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => actions.onViewFailures?.(endpoint)}
                  >
                    View failures
                  </Button>
                )}
              </div>
            )}

            {off && (
              <div className="grid items-center gap-4 border-t border-dashed pt-4 sm:grid-cols-[176px_1fr]">
                <EndpointUnpluggedPencilArt className="justify-self-center" />
                <div className="grid justify-items-start gap-2">
                  <div className="grid gap-1">
                    <h3 className="font-semibold">
                      {endpoint.disabledAt
                        ? `Turned off on ${formatDate(endpoint.disabledAt, { locale })}`
                        : "Turned off"}
                    </h3>
                    <p className="text-muted-foreground text-[13px]">
                      {pending > 0 ? (
                        <>
                          <b className="text-foreground font-medium tabular-nums">
                            {formatCount(pending, locale)} {pending === 1 ? "event" : "events"}{" "}
                            pending
                          </b>
                          {endpoint.keptUntil
                            ? ` · kept until ${formatDay(endpoint.keptUntil, { locale })}.`
                            : "."}
                          {" Choose to send or skip them when you turn it back on."}
                        </>
                      ) : (
                        "Nothing is waiting. New events are kept while it's off."
                      )}
                    </p>
                  </div>
                  {canManage && (actions.onSendTest ?? actions.onEnable) && (
                    <div className="flex flex-wrap gap-2">
                      {actions.onSendTest && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => actions.onSendTest?.(endpoint)}
                        >
                          <SendIcon />
                          Send test event
                        </Button>
                      )}
                      {actions.onEnable && (
                        <Button
                          size="sm"
                          disabled={enabling.pending && enabling.id === endpoint.id}
                          onClick={() => enable(endpoint)}
                        >
                          <PowerIcon />
                          Enable…
                        </Button>
                      )}
                    </div>
                  )}
                  {enabling.id === endpoint.id && <ErrorText error={enabling.error} />}
                </div>
              </div>
            )}
          </article>
        )
      })}

      {endpoints.some((endpoint) => !!endpoint.days?.length) && (
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-xs">
          <span>Each bar is one day</span>
          <DayBarsLegend
            labels={{
              ok: "Delivered · ≥ 97%",
              partial: "Partial · 60–96%",
              failed: "Failed · < 60%",
              none: "No data",
            }}
          />
        </div>
      )}

      {dialogs.element}
    </section>
  )
}
