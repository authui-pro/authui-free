"use client"

import { useState } from "react"

import { BookOpenIcon, PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { cn } from "@/lib/utils"

import { FirstDeliverySceneArt } from "../illustrations/first-delivery-scene-art"
import { DayBars, type BarState, type DayBar } from "../api-kit/day-bars"
import { formatCount, formatDay, formatPercent, formatRelative } from "../api-kit/format"
import { EndpointStatusBadge, HttpStatus, InlineCode } from "../api-kit/status-badge"
import { AUTO_DISABLE_AFTER } from "../api-kit/types"
import type { WebhookEndpoint, WebhookEventType } from "../api-kit/types"
import type { ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"
import { useEndpointDialogs } from "../api-webhooks-kit/endpoint-dialog-host"
import type { EnableChoice } from "../api-webhooks-kit/endpoint-dialogs"
import { EndpointMenu, type EndpointMenuAction } from "../api-webhooks-kit/endpoint-menu"

// Copyright (c) 2026 AuthUI · webhook-endpoints 1.0.0 · MIT License · https://authui.pro/license

/** One endpoint row: the endpoint and, for the success column, its last 30 days. */
export interface WebhookEndpointRow extends WebhookEndpoint {
  /** One bar per day of the last 30, oldest first: ok ≥ 97% delivered, partial, failed, none. */
  days?: readonly (BarState | DayBar)[]
}

export interface WebhookEndpointsProps {
  endpoints: readonly WebhookEndpointRow[]
  /** Opens your Add endpoint form (the add-webhook-endpoint dialog). */
  onAdd?: () => void
  /** Opens your webhooks guide: "Docs" in the header, "Read the guide" when there are none. */
  onOpenDocs?: () => void
  /** Shown under "Popular events" when there are no endpoints yet. */
  popularEvents?: readonly WebhookEventType[]
  onEdit?: (endpoint: WebhookEndpointRow) => void
  /** Opens your Send test event dialog for this endpoint. */
  onSendTest?: (endpoint: WebhookEndpointRow) => void
  /** Opens the endpoint's signing secret (a sheet or its page). */
  onSigningSecret?: (endpoint: WebhookEndpointRow) => void
  /** Turns the endpoint off; new events are kept 7 days. */
  onDisable?: (endpoint: WebhookEndpointRow) => ApiResult
  /** Turns a disabled endpoint back on: send or skip what piled up, maybe a test event first. */
  onEnable?: (endpoint: WebhookEndpointRow, choice: EnableChoice) => ApiResult
  onDelete?: (endpoint: WebhookEndpointRow) => ApiResult
  /** Members who can't change webhooks see the list without Add or a menu. Default true. */
  canManage?: boolean
  /** Failed attempts in a row before an endpoint turns off (it also does after 3 days). */
  disableAfter?: number
  /** Unix seconds; default the current time. */
  now?: number
  /** Default "en-US". */
  locale?: string
  className?: string
}

/** The menu's actions, in order. */
const ACTIONS: readonly EndpointMenuAction[] = ["edit", "test", "secret", "disable", "delete"]

type StatusTab = "all" | "active" | "failing" | "disabled"

const TABS: readonly { value: StatusTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "failing", label: "Failing" },
  { value: "disabled", label: "Disabled" },
]

/** Retrying endpoints count as failing: some of their deliveries wait for another attempt. */
function inTab(endpoint: WebhookEndpoint, tab: StatusTab) {
  if (tab === "all") return true
  if (tab === "failing") return endpoint.status === "failing" || endpoint.status === "retrying"
  return endpoint.status === tab
}

const eventsLabel = (endpoint: WebhookEndpoint, locale: string) =>
  endpoint.events.includes("*") ? "All" : formatCount(endpoint.events.length, locale)

/** The URL as people name it: no scheme. */
const shortUrl = (url: string) => url.replace(/^[a-z]+:\/\//i, "")

/**
 * Your webhook endpoints as a table: status tabs, each URL with its note, how many events it
 * gets, its state, the 30-day success rate and the last delivery, and a row menu whose Disable,
 * Delete and Enable open their dialogs. With no endpoints it explains webhooks and offers Add.
 */
export function WebhookEndpoints({
  endpoints,
  onAdd,
  onOpenDocs,
  popularEvents = [],
  canManage = true,
  disableAfter = AUTO_DISABLE_AFTER,
  now: nowProp,
  locale = "en-US",
  className,
  ...actions
}: WebhookEndpointsProps) {
  const now = useNow(nowProp)
  const [tab, setTab] = useState<StatusTab>("all")
  const dialogs = useEndpointDialogs(actions, { testFirst: true, now, locale })
  const shown = endpoints.filter((endpoint) => inTab(endpoint, tab))
  const empty = endpoints.length === 0
  const menu = canManage && ACTIONS.length > 0

  const menuFor = (endpoint: WebhookEndpointRow) => (
    <EndpointMenu
      endpoint={endpoint}
      actions={ACTIONS}
      onEdit={actions.onEdit && (() => actions.onEdit?.(endpoint))}
      onSendTest={actions.onSendTest && (() => actions.onSendTest?.(endpoint))}
      onSigningSecret={actions.onSigningSecret && (() => actions.onSigningSecret?.(endpoint))}
      onDisable={actions.onDisable && (() => dialogs.open("disable", endpoint))}
      onEnable={actions.onEnable && (() => dialogs.open("enable", endpoint))}
      onDelete={actions.onDelete && (() => dialogs.open("delete", endpoint))}
    />
  )

  return (
    <section className={cn("grid w-full gap-4 text-sm", className)}>
      <header className="flex flex-wrap items-end gap-3">
        <div className="grid min-w-0 flex-1 gap-1">
          <h2 className="text-xl font-semibold tracking-tight">Webhook endpoints</h2>
          <p className="text-muted-foreground">
            {empty
              ? "Get a POST on your server when something happens in your app."
              : "We send a signed POST to each URL when its events happen."}
          </p>
        </div>
        {!empty && onOpenDocs && (
          <Button variant="ghost" onClick={onOpenDocs}>
            <BookOpenIcon />
            Docs
          </Button>
        )}
        {!empty && canManage && onAdd && (
          <Button onClick={onAdd}>
            <PlusIcon />
            Add endpoint
          </Button>
        )}
      </header>

      {empty ? (
        <div className="bg-card grid gap-6 rounded-xl border p-6 shadow-xs">
          <div className="bg-muted/40 grid justify-items-center gap-4 rounded-lg border p-6 text-center">
            <FirstDeliverySceneArt />
            <div className="grid max-w-[25rem] gap-1.5">
              <h3 className="text-lg font-semibold">No endpoints yet</h3>
              <p className="text-muted-foreground">
                Add a URL and pick the events it should receive. Every request is signed so you can
                check it came from us.
              </p>
            </div>
            {((canManage && onAdd !== undefined) || onOpenDocs !== undefined) && (
              <div className="flex flex-wrap justify-center gap-2">
                {canManage && onAdd && (
                  <Button onClick={onAdd}>
                    <PlusIcon />
                    Add endpoint
                  </Button>
                )}
                {onOpenDocs && (
                  <Button variant="outline" onClick={onOpenDocs}>
                    <BookOpenIcon />
                    Read the guide
                  </Button>
                )}
              </div>
            )}
            <p className="text-muted-foreground text-[13px]">
              We retry failed deliveries 5 times over about 10 hours.
            </p>
          </div>
          {popularEvents.length > 0 && (
            <div className="grid gap-2">
              <h3 className="font-semibold">Popular events</h3>
              <ul className="grid gap-2 sm:grid-cols-3">
                {popularEvents.map((event) => (
                  <li
                    key={event.type}
                    className="grid justify-items-start gap-1 rounded-lg border p-4"
                  >
                    <InlineCode>{event.type}</InlineCode>
                    <span className="text-muted-foreground text-[13px]">{event.description}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <>
          <Tabs value={tab} onValueChange={(value) => setTab(value as StatusTab)}>
            <TabsList className="h-8">
              {TABS.map((item) => (
                <TabsTrigger key={item.value} value={item.value} className="px-2.5">
                  {item.label}
                  <span className="text-muted-foreground text-xs tabular-nums">
                    {formatCount(
                      endpoints.filter((endpoint) => inTab(endpoint, item.value)).length,
                      locale,
                    )}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="bg-card overflow-hidden rounded-xl border shadow-xs">
            <Table className="min-w-[800px]">
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="h-10 px-4">Endpoint</TableHead>
                  <TableHead className="h-10 px-4 text-right">Events</TableHead>
                  <TableHead className="h-10 px-4">Status</TableHead>
                  <TableHead className="h-10 w-[180px] px-4">Success rate · 30 d</TableHead>
                  <TableHead className="h-10 px-4">Last delivery</TableHead>
                  {menu && (
                    <TableHead className="h-10 w-[52px] px-2">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((endpoint) => {
                  const off = endpoint.status === "disabled"
                  const failing = endpoint.status === "failing" || endpoint.status === "retrying"
                  return (
                    <TableRow key={endpoint.id}>
                      <TableCell className="px-4 py-3">
                        <div className="grid gap-0.5">
                          <span
                            className={cn(
                              "font-mono text-[13px] font-medium",
                              off && "text-muted-foreground",
                            )}
                          >
                            {shortUrl(endpoint.url)}
                          </span>
                          {endpoint.description && (
                            <span className="text-muted-foreground text-[13px]">
                              {endpoint.description}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-right tabular-nums">
                        {eventsLabel(endpoint, locale)}
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <EndpointStatusBadge status={endpoint.status} />
                      </TableCell>
                      <TableCell className="w-[180px] px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-12 flex-none text-right font-medium tabular-nums">
                            {endpoint.successRate === undefined
                              ? "—"
                              : formatPercent(endpoint.successRate, locale)}
                          </span>
                          {endpoint.days && endpoint.days.length > 0 && (
                            <DayBars
                              days={endpoint.days}
                              size="d30"
                              muted={off}
                              label={`Last ${String(endpoint.days.length)} days`}
                            />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        {off ? (
                          <div className="text-muted-foreground grid gap-1 text-[13px]">
                            <span>
                              {endpoint.disabledAt
                                ? `Off since ${formatDay(endpoint.disabledAt, { locale })}`
                                : "Off"}
                            </span>
                            {(endpoint.pendingCount ?? 0) > 0 && (
                              <span className="tabular-nums">
                                {formatCount(endpoint.pendingCount ?? 0, locale)} pending
                              </span>
                            )}
                          </div>
                        ) : endpoint.lastDeliveryAt ? (
                          <div className="grid justify-items-start gap-1">
                            <HttpStatus code={endpoint.lastStatusCode ?? null} />
                            {failing && (endpoint.consecutiveFailures ?? 0) > 0 ? (
                              <span className="text-[13px] text-red-700 dark:text-red-400">
                                {formatCount(endpoint.consecutiveFailures ?? 0, locale)} failed in a
                                row
                              </span>
                            ) : (
                              <span className="text-muted-foreground text-[13px]">
                                {formatRelative(endpoint.lastDeliveryAt, { now, locale })}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-[13px]">
                            No deliveries yet
                          </span>
                        )}
                      </TableCell>
                      {menu && (
                        <TableCell className="w-[52px] px-2 py-3">{menuFor(endpoint)}</TableCell>
                      )}
                    </TableRow>
                  )
                })}
                {shown.length === 0 && (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={6} className="text-muted-foreground h-24 px-4 text-center">
                      No endpoints in this tab.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <footer className="text-muted-foreground flex flex-wrap justify-between gap-2 px-1 text-[13px]">
            <span>
              Endpoints turn off after {disableAfter} failed attempts in a row or 3 days of
              failures.
            </span>
            <span className="ml-auto tabular-nums">
              {formatCount(shown.length, locale)} of {formatCount(endpoints.length, locale)}
            </span>
          </footer>
        </>
      )}

      {dialogs.element}
    </section>
  )
}
