"use client"

import { useId, useState, type FormEvent } from "react"

import { PlusIcon, SendIcon, TriangleAlertIcon, RefreshCwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import { cn } from "@/lib/utils"

import { EndpointSecretUiArt } from "../illustrations/endpoint-secret-ui-art"
import { apiErrorMessage, isApiError, type ApiError } from "../api-kit/api-error"
import { CodeBlock } from "../api-kit/code-block"
import { SecretField } from "../api-kit/secret-field"
import { ErrorText } from "../api-kit/error-text"
import type { WebhookEndpoint, WebhookEventType } from "../api-kit/types"
import { useApiAction, type ApiResult } from "../api-kit/use-api-action"
import {
  checkEndpointUrl,
  type CreatedWebhookEndpoint,
  type EndpointFormValues,
} from "../api-webhooks-kit/endpoint-form"
import {
  ALL_EVENTS,
  groupEvents,
  groupState,
  orderedSelection,
  setGroup,
  splitEvents,
  toggleType,
} from "../api-webhooks-kit/event-types"
import type { PayloadVersion } from "../api-webhooks-kit/endpoint-form"
import { ChoiceSelect } from "../prefs-kit/choice-select"

// Copyright (c) 2026 AuthUI · add-webhook-endpoint 1.0.0 · MIT License · https://authui.pro/license

export interface AddWebhookEndpointProps {
  /** Every event type an endpoint can receive; `group` (or the part before the dot) groups them. */
  eventTypes: readonly WebhookEventType[]
  /** Group names by group id: `{ user: "Users" }` (default: the id, capitalized). */
  groupLabels?: Readonly<Record<string, string>>
  /** The API versions a payload can be pinned to, newest last. */
  versions?: readonly PayloadVersion[]
  /** The form at first: an empty URL, no note, the events you pass, the account's version. */
  defaultValues?: Partial<EndpointFormValues>
  /**
   * Saves the endpoint. Your backend checks the URL with a request first: return
   * `{ code: "url_unreachable", message }` when it fails; `skipCheck` is true after "Save anyway".
   * Resolve with the saved endpoint (in "add" mode with its whole signing secret), or an
   * `ApiError` (`invalid_url` with `field: "url"` marks the field).
   */
  onSubmit: (
    values: EndpointFormValues,
    options: { skipCheck: boolean },
  ) => ApiResult<CreatedWebhookEndpoint | WebhookEndpoint>
  /** Opens your Send test event dialog for the new endpoint. */
  onSendTest?: (endpoint: WebhookEndpoint) => void
  /** Called once the endpoint is saved and the dialog closes. */
  onDone?: (endpoint: WebhookEndpoint) => void
  /** "add" (default) ends on the signing secret; "edit" saves changes and closes. */
  mode?: "add" | "edit"
  /** Show the Add endpoint button that opens the dialog. Default true. */
  trigger?: boolean
  /** The dialog's open state (uncontrolled when left out). */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** The error the dialog opens with (tests and previews). */
  defaultError?: ApiError
  /** The saved endpoint the dialog opens on (tests and previews). */
  defaultSaved?: CreatedWebhookEndpoint
  /** The 3-line check shown under the secret (Node.js). */
  verifySnippet?: string
  className?: string
}

const VERIFY = `const sig = req.headers["example-signature"]
// checks t within 300 s and every v1
webhooks.verify(rawBody, sig, process.env.EXAMPLE_WEBHOOK_SECRET)`

/** "6 events", "1 event", "All events". */
function eventCount(events: readonly string[]) {
  if (events.includes(ALL_EVENTS)) return "All events"
  return `${String(events.length)} ${events.length === 1 ? "event" : "events"}`
}

/**
 * An Add endpoint button and its dialog: the URL (https, checked as you type), an optional note,
 * all events or a grouped checklist, the payload version. Your backend pings the URL on save; if
 * it can't be reached the dialog says why and offers Save anyway or Try again. Then it shows the
 * whole signing secret once, a 3-line verify snippet and Send test event.
 */
export function AddWebhookEndpoint({
  eventTypes,
  groupLabels,
  versions = [],
  defaultValues,
  onSubmit,
  onSendTest,
  onDone,
  mode = "add",
  trigger = true,
  defaultError,
  defaultSaved,
  verifySnippet = VERIFY,
  className,
  ...props
}: AddWebhookEndpointProps) {
  const id = useId()
  const initial = {
    url: defaultValues?.url ?? "",
    description: defaultValues?.description ?? "",
    events: defaultValues?.events ?? [],
    apiVersion: defaultValues?.apiVersion,
  }
  const [openState, setOpenState] = useState(false)
  const open = props.open ?? openState
  const [url, setUrl] = useState(initial.url)
  const [touched, setTouched] = useState(initial.url !== "")
  const [description, setDescription] = useState(initial.description)
  const [all, setAll] = useState(() => splitEvents(initial.events).all)
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => splitEvents(initial.events).types)
  const [apiVersion, setApiVersion] = useState(initial.apiVersion ?? versions[0]?.id ?? "")
  const action = useApiAction()
  const pending = action.pending
  /** `defaultError` shows until the first save or reset. */
  const [initialError, setInitialError] = useState(defaultError ?? null)
  const error = action.error ?? initialError
  const setError = (next: ApiError | null) => {
    setInitialError(null)
    action.setError(next)
  }
  const [saved, setSaved] = useState<CreatedWebhookEndpoint | null>(defaultSaved ?? null)

  const groups = groupEvents(eventTypes, groupLabels)
  const urlProblem = checkEndpointUrl(url)
  const urlError =
    (touched && url.trim() !== "" ? urlProblem : null) ??
    (error &&
    error.code !== "url_unreachable" &&
    (error.field === "url" || error.code === "invalid_url")
      ? apiErrorMessage(error)
      : null)
  const unreachable = error?.code === "url_unreachable"
  const events = all ? [ALL_EVENTS] : orderedSelection(eventTypes, picked)
  const ready = urlProblem === null && events.length > 0

  function reset() {
    setUrl(initial.url)
    setTouched(initial.url !== "")
    setDescription(initial.description)
    setAll(splitEvents(initial.events).all)
    setPicked(splitEvents(initial.events).types)
    setApiVersion(initial.apiVersion ?? versions[0]?.id ?? "")
    setError(null)
    setSaved(null)
  }

  function setOpen(next: boolean) {
    if (pending) return
    if (!next) reset()
    setOpenState(next)
    props.onOpenChange?.(next)
  }

  async function save(skipCheck: boolean) {
    setTouched(true)
    if (!ready) return
    setInitialError(null)
    let endpoint = undefined as CreatedWebhookEndpoint | WebhookEndpoint | undefined
    const ok = await action.run(async () => {
      const result = await onSubmit(
        {
          url: url.trim(),
          description: description.trim(),
          events,
          apiVersion: apiVersion || undefined,
        },
        { skipCheck },
      )
      if (isApiError(result)) return result
      endpoint = result
    })
    if (!ok || !endpoint) return
    if (mode === "add" && "secret" in endpoint) {
      setSaved(endpoint)
      return
    }
    onDone?.(endpoint)
    setOpen(false)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void save(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && (
        <Button className={className} onClick={() => setOpen(true)}>
          <PlusIcon />
          {mode === "edit" ? "Edit endpoint" : "Add endpoint"}
        </Button>
      )}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        {saved ? (
          <>
            <EndpointSecretUiArt className="justify-self-center" />
            <DialogHeader>
              <DialogTitle>Endpoint added</DialogTitle>
              <DialogDescription>
                Copy the signing secret now. It&apos;s used to check that each request really came
                from us.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <span id={`${id}-secret`} className="text-sm font-medium">
                Signing secret
              </span>
              <SecretField
                value={saved.secret}
                label="Signing secret"
                note="You can reveal it again later after confirming it's you."
              />
            </div>
            <CodeBlock code={verifySnippet} language="js" title="Node.js · verify" wrap />
            <DialogFooter>
              {onSendTest && (
                <Button variant="outline" onClick={() => onSendTest(saved)}>
                  <SendIcon />
                  Send test event
                </Button>
              )}
              <Button
                onClick={() => {
                  onDone?.(saved)
                  setOpen(false)
                }}
              >
                Done
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form noValidate onSubmit={submit} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>{mode === "edit" ? "Edit endpoint" : "Add endpoint"}</DialogTitle>
              <DialogDescription>We&apos;ll POST signed events to this URL.</DialogDescription>
            </DialogHeader>

            <div className="grid gap-2">
              <Label htmlFor={`${id}-url`}>Endpoint URL</Label>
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
                aria-describedby={urlError !== null || unreachable ? `${id}-url-error` : undefined}
                onBlur={() => setTouched(true)}
                onChange={(event) => {
                  setUrl(event.target.value)
                  if (error) setError(null)
                }}
                className="h-9 font-mono"
              />
              {urlError !== null && (
                <p id={`${id}-url-error`} className="text-[13px] text-red-700 dark:text-red-400">
                  {urlError}
                </p>
              )}
              {unreachable && error && (
                <div
                  id={`${id}-url-error`}
                  role="alert"
                  className="flex gap-2 rounded-lg border border-red-700/25 bg-red-500/10 px-3 py-2.5 text-[13px] text-red-700 dark:border-red-400/25 dark:bg-red-500/15 dark:text-red-400"
                >
                  <TriangleAlertIcon className="mt-0.5 size-4 flex-none" />
                  <span>{apiErrorMessage(error)}</span>
                </div>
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

            <fieldset className="grid gap-2">
              <legend className="mb-2 text-sm font-medium">Events</legend>
              <RadioGroup
                value={all ? "all" : "select"}
                onValueChange={(value) => setAll(value === "all")}
                aria-label="Events to send"
                className="grid grid-cols-2 gap-2"
              >
                {(
                  [
                    { value: "all", title: "All events", note: "Including future ones" },
                    {
                      value: "select",
                      title: "Select events",
                      note: `${String(picked.size)} of ${String(eventTypes.length)} chosen`,
                    },
                  ] as const
                ).map((choice) => (
                  <Label
                    key={choice.value}
                    htmlFor={`${id}-${choice.value}`}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal",
                      (choice.value === "all") === all && "border-primary ring-primary ring-1",
                    )}
                  >
                    <RadioGroupItem
                      id={`${id}-${choice.value}`}
                      value={choice.value}
                      disabled={pending}
                      className="mt-0.5"
                    />
                    <span className="grid gap-0.5">
                      <span className="text-sm font-medium">{choice.title}</span>
                      <span className="text-muted-foreground text-[13px] tabular-nums">
                        {choice.note}
                      </span>
                    </span>
                  </Label>
                ))}
              </RadioGroup>
              {!all && (
                <div className="relative overflow-hidden rounded-lg border">
                  <div className="max-h-[214px] overflow-y-auto pb-3">
                    {groups.map((group, index) => {
                      const { count, state } = groupState(group, picked)
                      return (
                        <div key={group.id} className={cn(index > 0 && "border-t")}>
                          <div className="text-muted-foreground flex items-center gap-3 px-3 pt-2 pb-1 text-xs font-medium">
                            <Checkbox
                              id={`${id}-group-${group.id}`}
                              checked={state === true}
                              disabled={pending}
                              onCheckedChange={(checked) =>
                                setPicked((now) => setGroup(now, group.types, checked === true))
                              }
                            />
                            <Label
                              htmlFor={`${id}-group-${group.id}`}
                              className="flex-1 text-xs font-medium"
                            >
                              {group.label}
                            </Label>
                            <span className="tabular-nums">
                              {count} of {group.types.length}
                            </span>
                          </div>
                          {group.types.map((type) => (
                            <div key={type.type} className="flex items-center gap-3 px-3 py-1.5">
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
                                className="min-w-0 flex-1 truncate font-mono text-[13px] font-normal"
                              >
                                {type.type}
                              </Label>
                              <span className="text-muted-foreground truncate text-xs">
                                {type.description}
                              </span>
                            </div>
                          ))}
                        </div>
                      )
                    })}
                  </div>
                  <span
                    aria-hidden="true"
                    className="from-popover pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-linear-to-t to-transparent"
                  />
                </div>
              )}
            </fieldset>

            {versions.length > 0 && (
              <div className="grid gap-2">
                <Label htmlFor={`${id}-version`}>Payload version</Label>
                <ChoiceSelect
                  id={`${id}-version`}
                  value={apiVersion}
                  disabled={pending}
                  onValueChange={setApiVersion}
                  choices={versions.map((version) => ({
                    value: version.id,
                    label: version.note ? `${version.id} (${version.note})` : version.id,
                  }))}
                  className="w-full"
                />
              </div>
            )}

            {!unreachable && urlError === null && <ErrorText error={error} />}

            <DialogFooter className="items-center">
              {!unreachable && (
                <span className="text-muted-foreground mr-auto hidden text-[13px] tabular-nums sm:inline">
                  {eventCount(events)}
                </span>
              )}
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              {unreachable ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={pending}
                    onClick={() => void save(true)}
                  >
                    Save anyway
                  </Button>
                  <Button type="submit" disabled={pending || !ready}>
                    <RefreshCwIcon className={cn(pending && "animate-spin")} />
                    Try again
                  </Button>
                </>
              ) : (
                <Button type="submit" disabled={pending || !ready}>
                  {pending
                    ? mode === "edit"
                      ? "Saving…"
                      : "Adding…"
                    : mode === "edit"
                      ? "Save changes"
                      : "Add endpoint"}
                </Button>
              )}
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
