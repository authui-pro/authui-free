"use client"

import { useId, useState, type FormEvent } from "react"

import { LockIcon, CircleCheckIcon, SearchIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { cn } from "@/lib/utils"

import { apiErrorMessage, isApiError } from "../api-kit/api-error"
import { ErrorText } from "../api-kit/error-text"
import { HeaderTable } from "../api-kit/header-table"
import { JsonView } from "../api-kit/json-view"
import type { WebhookEndpoint, WebhookEventType } from "../api-kit/types"
import { useApiAction, type ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"
import { checkEndpointUrl, type EndpointFormValues } from "../api-webhooks-kit/endpoint-form"
import {
  exampleEvent,
  groupEvents,
  groupState,
  orderedSelection,
  setGroup,
  toggleType,
} from "../api-webhooks-kit/event-types"
import type { PayloadVersion } from "../api-webhooks-kit/endpoint-form"
import { ChoiceSelect } from "../prefs-kit/choice-select"

// Copyright (c) 2026 AuthUI · webhook-endpoint-form 1.0.0 · MIT License · https://authui.pro/license

export interface WebhookEndpointFormProps {
  /** Every event type an endpoint can receive; `example` is the `data` its payload shows. */
  eventTypes: readonly WebhookEventType[]
  /** Group names by group id: `{ user: "Users" }` (default: the id, capitalized). */
  groupLabels?: Readonly<Record<string, string>>
  /** The API versions a payload can be pinned to, newest last. */
  versions?: readonly PayloadVersion[]
  /** The account's API version: the payload's `api_version` unless the endpoint pins its own. */
  accountVersion?: string
  /** The form at first (an empty URL and no events by default). */
  defaultValues?: Partial<EndpointFormValues>
  /** What the event search holds at first (tests and previews). */
  defaultSearch?: string
  /**
   * Saves the endpoint: resolve with it, or an `ApiError` (`invalid_url` / `url_unreachable`
   * with `field: "url"` marks the URL field).
   */
  onSubmit: (values: EndpointFormValues) => ApiResult<WebhookEndpoint>
  onCancel?: () => void
  /** The example payload's event id and time (Unix seconds; default now). */
  sampleEventId?: string
  sampleCreated?: number
  /** The headers every request carries, as your backend names them. */
  signatureHeader?: string
  eventHeader?: string
  className?: string
}

/** "invoice." for a group of invoice.* types; "" when the group mixes prefixes. */
function groupPattern(types: readonly WebhookEventType[]) {
  const prefixes = new Set(types.map((type) => type.type.split(".")[0]))
  const [first] = [...prefixes]
  return prefixes.size === 1 && first ? `${first}.*` : ""
}

/**
 * Add a webhook endpoint on a page: the URL with its https check, an optional note, event search
 * with group checkboxes and removable chips, the payload version; beside the form, the exact
 * payload of the event you point at, the headers every request carries and the retry rule.
 */
export function WebhookEndpointForm({
  eventTypes,
  groupLabels,
  versions = [],
  accountVersion,
  defaultValues,
  defaultSearch = "",
  onSubmit,
  onCancel,
  sampleEventId = "evt_01JD8X4K2M9QF7",
  sampleCreated: sampleProp,
  signatureHeader = "Example-Signature",
  eventHeader = "Example-Event",
  className,
}: WebhookEndpointFormProps) {
  const id = useId()
  const sampleCreated = useNow(sampleProp)
  const [url, setUrl] = useState(defaultValues?.url ?? "")
  const [touched, setTouched] = useState(Boolean(defaultValues?.url))
  const [description, setDescription] = useState(defaultValues?.description ?? "")
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set(defaultValues?.events))
  const [search, setSearch] = useState(defaultSearch)
  const [apiVersion, setApiVersion] = useState(
    defaultValues?.apiVersion ?? accountVersion ?? versions[0]?.id ?? "",
  )
  const { pending, error, setError, run } = useApiAction()

  const query = search.trim().toLowerCase()
  const matching = eventTypes.filter(
    (type) =>
      query === "" ||
      type.type.toLowerCase().includes(query) ||
      type.description.toLowerCase().includes(query),
  )
  const groups = groupEvents(matching, groupLabels)
  const chosen = orderedSelection(eventTypes, picked)
  const [focus, setFocus] = useState<string | undefined>(
    () =>
      (
        eventTypes.find((type) => picked.has(type.type) && type.example !== undefined) ??
        eventTypes[0]
      )?.type,
  )
  const shown = eventTypes.find((type) => type.type === focus) ?? eventTypes[0]

  const urlProblem = checkEndpointUrl(url)
  const urlError =
    (touched && url.trim() !== "" ? urlProblem : null) ??
    (error &&
    (error.field === "url" || error.code === "invalid_url" || error.code === "url_unreachable")
      ? apiErrorMessage(error)
      : null)
  const ready = urlProblem === null && picked.size > 0
  const version = apiVersion || accountVersion

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched(true)
    if (!ready) return
    void run(async () => {
      const result = await onSubmit({
        url: url.trim(),
        description: description.trim(),
        events: chosen,
        apiVersion: apiVersion || undefined,
      })
      if (isApiError(result)) return result
    })
  }

  const payload =
    shown && exampleEvent(shown, { id: sampleEventId, apiVersion: version, created: sampleCreated })

  return (
    <div
      className={cn(
        "bg-card grid w-full overflow-hidden rounded-xl border text-sm shadow-xs md:grid-cols-[minmax(0,1fr)_340px]",
        className,
      )}
    >
      <form noValidate onSubmit={submit} className="grid content-start gap-6 p-6">
        <div className="grid gap-1">
          <h2 className="text-xl font-semibold tracking-tight">Add endpoint</h2>
          <p className="text-muted-foreground">
            Pick what to send and see the exact payload you&apos;ll get.
          </p>
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor={`${id}-url`}>Endpoint URL</Label>
            {urlProblem === null && (
              <span className="flex items-center gap-1 text-[13px] font-medium text-emerald-700 dark:text-emerald-400">
                <LockIcon className="size-3.5" />
                HTTPS
              </span>
            )}
          </div>
          <div className="relative">
            <Input
              id={`${id}-url`}
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder="https://hooks.example.com/webhooks"
              value={url}
              disabled={pending}
              aria-invalid={urlError !== null || undefined}
              aria-describedby={urlError !== null ? `${id}-url-error` : undefined}
              onBlur={() => setTouched(true)}
              onChange={(event) => {
                setUrl(event.target.value)
                if (error) setError(null)
              }}
              className="h-9 pr-9 font-mono"
            />
            {urlProblem === null && (
              <CircleCheckIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-emerald-700 dark:text-emerald-400" />
            )}
          </div>
          {urlError !== null && (
            <p id={`${id}-url-error`} className="text-[13px] text-red-700 dark:text-red-400">
              {urlError}
            </p>
          )}
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor={`${id}-description`}>Description</Label>
            <span className="text-muted-foreground text-[13px]">Optional</span>
          </div>
          <Input
            id={`${id}-description`}
            value={description}
            disabled={pending}
            maxLength={120}
            placeholder="What this endpoint is for"
            onChange={(event) => setDescription(event.target.value)}
            className="h-9"
          />
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor={`${id}-search`}>Events</Label>
            <span className="text-muted-foreground text-[13px] tabular-nums">
              {picked.size} selected
            </span>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <div className="relative border-b">
              <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                id={`${id}-search`}
                type="search"
                value={search}
                placeholder="Search events"
                disabled={pending}
                onChange={(event) => setSearch(event.target.value)}
                className="h-9 rounded-none border-0 pr-24 pl-9 shadow-none focus-visible:ring-0 dark:bg-transparent"
              />
              {query !== "" && (
                <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs tabular-nums">
                  {matching.length} {matching.length === 1 ? "match" : "matches"}
                </span>
              )}
            </div>
            <div className="max-h-[240px] overflow-y-auto">
              {groups.map((group, index) => {
                const { state } = groupState(group, picked)
                return (
                  <div key={group.id} className={cn(index > 0 && "border-t")}>
                    <div className="bg-muted/40 flex items-center gap-3 px-3 py-2">
                      <Checkbox
                        id={`${id}-group-${group.id}`}
                        checked={state === true}
                        disabled={pending}
                        onCheckedChange={(checked) =>
                          setPicked((now) => setGroup(now, group.types, checked === true))
                        }
                      />
                      <Label htmlFor={`${id}-group-${group.id}`} className="flex-1 font-medium">
                        {group.label}
                      </Label>
                      <span className="text-muted-foreground font-mono text-xs">
                        {groupPattern(group.types)}
                      </span>
                    </div>
                    {group.types.map((type) => (
                      <div
                        key={type.type}
                        className={cn(
                          "flex items-center gap-3 border-t border-dashed py-2 pr-3 pl-10",
                          focus === type.type && "bg-accent/60",
                        )}
                        onMouseEnter={() => setFocus(type.type)}
                        onFocus={() => setFocus(type.type)}
                      >
                        <Checkbox
                          id={`${id}-event-${type.type}`}
                          checked={picked.has(type.type)}
                          disabled={pending}
                          onCheckedChange={(checked) =>
                            setPicked((now) => toggleType(now, type.type, checked === true))
                          }
                        />
                        <Label
                          htmlFor={`${id}-event-${type.type}`}
                          className="min-w-0 flex-1 truncate font-mono text-[13px] font-normal sm:max-w-[190px] sm:min-w-[190px] sm:flex-none"
                        >
                          {type.type}
                        </Label>
                        <span className="text-muted-foreground min-w-0 truncate text-[13px]">
                          {type.description}
                        </span>
                      </div>
                    ))}
                  </div>
                )
              })}
              {groups.length === 0 && (
                <p className="text-muted-foreground px-3 py-6 text-center">
                  No event matches “{search.trim()}”.
                </p>
              )}
            </div>
          </div>
          {chosen.length > 0 && (
            <ul aria-label="Selected events" className="flex flex-wrap gap-1.5">
              {chosen.map((type) => (
                <li
                  key={type}
                  className="bg-muted flex h-6 items-center gap-0.5 rounded-md pl-2 font-mono text-xs"
                >
                  {type}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Remove ${type}`}
                    disabled={pending}
                    onClick={() => setPicked((now) => toggleType(now, type, false))}
                    className="text-muted-foreground hover:text-foreground size-6"
                  >
                    <XIcon className="size-3" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {versions.length > 0 && (
          <div className="grid gap-2">
            <Label htmlFor={`${id}-version`}>Payload version</Label>
            <ChoiceSelect
              id={`${id}-version`}
              value={apiVersion}
              disabled={pending}
              onValueChange={setApiVersion}
              choices={versions.map((item) => ({
                value: item.id,
                label: item.note ? `${item.id} (${item.note})` : item.id,
              }))}
              className="w-full"
            />
          </div>
        )}

        {urlError === null && <ErrorText error={error} />}

        <div className="flex flex-wrap justify-end gap-2 border-t pt-6">
          {onCancel && (
            <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={pending || !ready}>
            {pending ? "Adding…" : "Add endpoint"}
          </Button>
        </div>
      </form>

      <aside
        aria-label="Example payload"
        className="bg-muted/30 grid min-w-0 content-start gap-3 border-t p-6 md:border-t-0 md:border-l"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold">Example payload</h3>
          {shown && (
            <span className="text-muted-foreground truncate font-mono text-xs">{shown.type}</span>
          )}
        </div>
        {payload && <JsonView value={payload} title={sampleEventId} label="Example payload" />}
        <h3 className="mt-1 font-semibold">Every request carries</h3>
        <HeaderTable
          stack
          label="Request headers"
          rows={[
            {
              name: signatureHeader,
              value: `t=${String(sampleCreated)},v1=5257a8…`,
              truncate: true,
            },
            { name: eventHeader, value: shown?.type ?? "" },
            { name: "Content-Type", value: "application/json" },
          ]}
        />
        <p className="text-muted-foreground text-[13px]">
          Reply with any 2xx within 15 s. 1 try + 5 retries: 1 min, 5 min, 30 min, 2 h, 8 h.
        </p>
      </aside>
    </div>
  )
}
