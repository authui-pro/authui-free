"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"

import { ChevronRightIcon, KeyRoundIcon, BookIcon, ActivityIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import { cn } from "@/lib/utils"

import { CodeBlock } from "../api-kit/code-block"
import { ErrorText } from "../api-kit/error-text"
import { formatDate, formatTime } from "../api-kit/format"
import {
  EndpointStatusBadge,
  EnvBadge,
  HttpStatus,
  KeyPrefix,
  MethodBadge,
} from "../api-kit/status-badge"
import type {
  Environment,
  EndpointStatus,
  HttpMethod,
} from "../api-kit/types"
import { useApiAction, type ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"
import { Stepper, type StepState } from "../api-kit/stepper"
import { ChecklistDoneTonalArt } from "../illustrations/checklist-done-tonal-art"
import { FirstRequestToastUiArt } from "../illustrations/first-request-toast-ui-art"

// Copyright (c) 2026 AuthUI · api-onboarding-checklist 1.0.0 · MIT License · https://authui.pro/license

/** A setup step. */
export type OnboardingStep = "key" | "request" | "webhook"

/** The steps, in order. */
const STEPS: readonly OnboardingStep[] = ["key", "request", "webhook"]

const LABELS: Record<OnboardingStep, string> = {
  key: "Create a key",
  request: "First request",
  webhook: "Set up a webhook",
}

/** The first request your backend saw from this account (from your request log). */
export interface FirstRequest {
  /** Its request id: "req_8KdP2x". */
  id: string
  method: HttpMethod
  /** "/v1/projects". */
  path: string
  status: number
  durationMs: number
  /** The key it came with. */
  key: { name: string; prefix: string; last4: string }
  /** When it arrived, Unix seconds. */
  at: number
}

/** What the first-key form sends to your backend. */
export interface NewKeyInput {
  name: string
  environment: Environment
  /** Days until it expires; null = never. */
  expiresInDays: number | null
}

export interface ApiOnboardingChecklistProps {
  /** The steps the account has finished (your backend knows: a key exists, a request arrived…). */
  done: readonly OnboardingStep[]
  /** The mode the account works in now: a badge in the header once a key exists. */
  environment?: Environment
  /** Shown in the header before anything is done. */
  estimate?: string
  /** The key in use (prefix + last 4 only), for the summary at the end. */
  apiKey?: { prefix: string; last4: string } | null
  /**
   * Creates the first key. Show the new key once (your reveal-once dialog), then mark "key" done.
   * Return or throw an `ApiError` to show it under the form.
   */
  onCreateKey: (input: NewKeyInput) => ApiResult
  /** "Skip setup": hide the guide without a key. */
  onSkip?: () => void
  /** The first request, once it arrived (poll your log, or push it). */
  firstRequest?: FirstRequest | null
  /** The command shown while waiting for it (it reads the key from `EXAMPLE_API_KEY`). */
  requestSample?: string
  /** "View in log": open that request in your request log. */
  onViewRequest?: (id: string) => void
  /** "Set up a webhook": open your add-endpoint dialog. */
  onSetUpWebhook: () => void
  /** The endpoint set up, for the summary at the end. */
  webhook?: { url: string; status: EndpointStatus } | null
  /** "Read the docs". */
  docsHref?: string
  /** "View requests": your request log. */
  requestsHref?: string
  /** "Dismiss" once every step is done: hide the guide for good. */
  onDismiss: () => void
  /** Now, Unix seconds (expiry dates in the key form). */
  now?: number
  locale?: string
}

const SAMPLE = `$ curl https://api.example.com/v1/projects \\
  -H "Authorization: Bearer $EXAMPLE_API_KEY"`

const CHEVRON = (
  <ChevronRightIcon />
)

/**
 * A first-run guide for your API: a stepper over the steps (create a key, send a first request,
 * set up a webhook, go live), the current step's body, a celebration when the first request
 * arrives, and a summary when everything is done.
 */
export function ApiOnboardingChecklist(props: ApiOnboardingChecklistProps) {
  const { done, locale = "en-US" } = props
  const finished = STEPS.filter((step) => done.includes(step))
  const current = STEPS.find((step) => !done.includes(step))
  const last = finished[finished.length - 1]
  const celebrating = current !== undefined && last === "request" && Boolean(props.firstRequest)
  const shown = celebrating || !current ? STEPS.indexOf(last ?? STEPS[0]!) : STEPS.indexOf(current)
  const steps = STEPS.map((step) => ({
    label: LABELS[step],
    state: (done.includes(step) ? "done" : step === current ? "current" : "todo") as StepState,
  }))

  let body: ReactNode
  if (!current) body = <Finished {...props} locale={locale} />
  else if (celebrating) body = <Arrived {...props} next={current} locale={locale} />
  else body = <Current {...props} step={current} locale={locale} />

  return (
    <section className="bg-card text-card-foreground w-full overflow-hidden rounded-xl border text-sm shadow-xs">
      <Stepper
        steps={steps}
        shown={Math.max(0, shown)}
        filled={finished.length + (current && !celebrating ? 1 : 0)}
        labels
        aside={
          finished.length > 0 ? (
            <EnvBadge environment={props.environment ?? "test"} />
          ) : (
            <span>{props.estimate ?? "About 5 minutes"}</span>
          )
        }
        className="border-b p-6 pb-4"
      />
      {body}
    </section>
  )
}

function Heading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="text-muted-foreground">{children}</p>
    </div>
  )
}

/** The step in progress. */
function Current({
  step,
  ...props
}: ApiOnboardingChecklistProps & { step: OnboardingStep; locale: string }) {
  if (step === "key") return <KeyForm {...props} />
  if (step === "request")
    return (
      <div className="grid gap-6 p-6">
        <Heading title="Send your first request">
          Run this with your test key. This page updates as soon as the request arrives.
        </Heading>
        <CodeBlock
          code={props.requestSample ?? SAMPLE}
          copyValue={(props.requestSample ?? SAMPLE).replace(/^\$ /gm, "")}
          language="shell"
          label="First request"
        />
        <p role="status" className="text-muted-foreground flex items-center gap-2 text-[13px]">
          <span
            aria-hidden="true"
            className="border-foreground/15 border-t-foreground size-3.5 animate-spin rounded-full border-2 motion-reduce:animate-none"
          />
          Waiting for the first request…
        </p>
      </div>
    )
  if (step === "webhook")
    return (
      <div className="grid justify-items-start gap-6 p-6">
        <Heading title="Set up a webhook">
          Get events pushed to your server instead of polling for them.
        </Heading>
        <Button type="button" onClick={props.onSetUpWebhook}>
          Set up a webhook
          {CHEVRON}
        </Button>
      </div>
    )
  return null
}

const EXPIRY = [30, 90, 365, null] as const

/** Step 1: name, mode (Test first) and expiry of the first key. */
function KeyForm(props: ApiOnboardingChecklistProps & { locale: string }) {
  const id = useId()
  const [name, setName] = useState("My first key")
  const [environment, setEnvironment] = useState<Environment>("test")
  const [days, setDays] = useState<number | null>(30)
  const { pending, error, setError, run } = useApiAction()
  const now = useNow(props.now)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) {
      setError({ code: "validation", message: "Give the key a name.", field: "name" })
      return
    }
    await run(() => props.onCreateKey({ name: name.trim(), environment, expiresInDays: days }))
  }

  const modes = [
    { value: "test", hint: "Sample data, safe to try things" },
    { value: "live", hint: "Real data and real charges" },
  ] as const

  return (
    <form onSubmit={(event) => void submit(event)} noValidate>
      <div className="grid gap-6 p-6">
        <Heading title="Create your first API key">
          Start with a test key. It only reaches test data, so nothing real can break.
        </Heading>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor={`${id}-name`}>Name</Label>
            <Input
              id={`${id}-name`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={pending}
              aria-invalid={error ? true : undefined}
              className="h-9"
            />
          </div>
          <div className="grid gap-2">
            <Label id={`${id}-mode`}>Mode</Label>
            <RadioGroup
              value={environment}
              onValueChange={(value) => setEnvironment(value as Environment)}
              aria-labelledby={`${id}-mode`}
              className="grid gap-3 sm:grid-cols-2"
            >
              {modes.map((mode) => (
                <Label
                  key={mode.value}
                  htmlFor={`${id}-${mode.value}`}
                  className={cn(
                    "flex cursor-pointer items-start gap-2 rounded-lg border p-3 font-normal",
                    environment === mode.value && "border-primary ring-primary ring-1",
                  )}
                >
                  <RadioGroupItem
                    value={mode.value}
                    id={`${id}-${mode.value}`}
                    disabled={pending}
                    className="mt-0.5"
                  />
                  <span className="grid gap-1">
                    <EnvBadge environment={mode.value} className="justify-self-start" />
                    <span className="text-muted-foreground text-[13px]">{mode.hint}</span>
                  </span>
                </Label>
              ))}
            </RadioGroup>
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${id}-expires`}>Expires</Label>
            <select
              id={`${id}-expires`}
              value={days === null ? "never" : String(days)}
              onChange={(event) =>
                setDays(event.target.value === "never" ? null : Number(event.target.value))
              }
              disabled={pending}
              className="border-input focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30 h-9 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:opacity-50"
            >
              {EXPIRY.map((value) => (
                <option key={String(value)} value={value === null ? "never" : String(value)}>
                  {value === null
                    ? "Never"
                    : `In ${value === 365 ? "1 year" : `${String(value)} days`} · ${formatDate(
                        now + value * 86400,
                        { locale: props.locale },
                      )}`}
                </option>
              ))}
            </select>
            <p className="text-muted-foreground text-[13px]">
              Full access. You can narrow it later in the key&apos;s settings.
            </p>
          </div>
          <ErrorText error={error} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 px-6 pb-6">
        {props.onSkip && (
          <Button
            type="button"
            variant="link"
            onClick={props.onSkip}
            className="text-muted-foreground mr-auto h-9 px-0 font-normal"
          >
            Skip setup
          </Button>
        )}
        <Button type="submit" disabled={pending} className="max-sm:w-full">
          {pending ? "Creating…" : "Continue"}
          {!pending && CHEVRON}
        </Button>
      </div>
    </form>
  )
}

/** The first request just arrived: what came through, then the next step. */
function Arrived({
  next,
  ...props
}: ApiOnboardingChecklistProps & { next: OnboardingStep; locale: string }) {
  const request = props.firstRequest!
  return (
    <div className="grid gap-6 p-6 sm:grid-cols-[260px_minmax(0,1fr)] sm:items-start">
      <FirstRequestToastUiArt className="justify-self-center" />
      <div className="grid min-w-0 gap-3">
        <Heading title="Your first request came through">
          The API answered in {request.durationMs} ms.
          {next === "webhook" && " Next, get events pushed to your server instead of polling."}
        </Heading>
        <dl className="divide-y rounded-lg border text-[13px]">
          <Row label="Request">
            <MethodBadge method={request.method} auto />
            <span className="truncate font-mono text-xs">{request.path}</span>
          </Row>
          <Row label="Response">
            <HttpStatus code={request.status} reason={`OK · ${String(request.durationMs)} ms`} />
          </Row>
          <Row label="Key">
            <span className="truncate">{request.key.name}</span>
            <KeyPrefix prefix={request.key.prefix} last4={request.key.last4} />
          </Row>
          <Row label="Request id">
            <span className="font-mono text-xs">{request.id}</span>
          </Row>
          <Row label="Received">
            {formatDate(request.at, { locale: props.locale })}, {formatTime(request.at)} UTC
          </Row>
        </dl>
        <div className="mt-1 flex flex-wrap gap-2">
          {next === "webhook" && (
            <Button type="button" onClick={props.onSetUpWebhook}>
              Set up a webhook
              {CHEVRON}
            </Button>
          )}
          {props.onViewRequest && (
            <Button
              type="button"
              variant="outline"
              onClick={() => props.onViewRequest?.(request.id)}
            >
              View in log
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex h-9 items-center justify-between gap-3 px-3">
      <dt className="text-muted-foreground flex-none">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1.5 tabular-nums">{children}</dd>
    </div>
  )
}

const LINK =
  "text-foreground inline-flex items-center gap-1.5 underline underline-offset-4 [&_svg]:size-4"

/** "Your app sent its first request and has a webhook." */
function summary(props: ApiOnboardingChecklistProps) {
  const parts: string[] = []
  if (props.firstRequest) parts.push("sent its first request")
  if (props.webhook) parts.push("has a webhook")
  return parts.length > 0 ? `Your app ${parts.join(" and ")}.` : "Your app is connected."
}

/** Every step done: what was set up, where to go next. */
function Finished(props: ApiOnboardingChecklistProps & { locale: string }) {
  return (
    <>
      <div className="grid justify-items-center gap-2 p-6 text-center">
        <ChecklistDoneTonalArt className="mb-2" />
        <h2 className="text-xl font-semibold tracking-tight">You&apos;re all set</h2>
        <p className="text-muted-foreground">{summary(props)}</p>
        <div className="text-muted-foreground mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[13px]">
          {props.apiKey && (
            <span className="inline-flex items-center gap-1.5">
              <KeyRoundIcon className="size-4" />
              <KeyPrefix prefix={props.apiKey.prefix} last4={props.apiKey.last4} />
            </span>
          )}
          {props.firstRequest && (
            <span className="inline-flex items-center gap-1.5">
              <HttpStatus code={props.firstRequest.status} />
              first request {formatTime(props.firstRequest.at)}
            </span>
          )}
          {props.webhook && (
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <EndpointStatusBadge status={props.webhook.status} bare />
              <span className="text-foreground truncate font-mono text-xs">
                {props.webhook.url.replace(/^https?:\/\//, "")}
              </span>
            </span>
          )}
        </div>
        {(props.docsHref ?? props.requestsHref) && (
          <div className="mt-2 flex flex-wrap justify-center gap-6">
            {props.docsHref && (
              <a href={props.docsHref} className={LINK}>
                <BookIcon />
                Read the docs
              </a>
            )}
            {props.requestsHref && (
              <a href={props.requestsHref} className={LINK}>
                <ActivityIcon />
                View requests
              </a>
            )}
          </div>
        )}
      </div>
      <div className="flex justify-end px-6 pb-6">
        <Button type="button" variant="outline" onClick={props.onDismiss} className="max-sm:w-full">
          Dismiss
        </Button>
      </div>
    </>
  )
}
