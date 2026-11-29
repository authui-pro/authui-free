"use client"

import { useId } from "react"

import { InfoIcon } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { cn } from "@/lib/utils"

import { ThrottledResponsesUiArt } from "../illustrations/throttled-responses-ui-art"
import { CodeBlock, CodeTabs, type CodeSample } from "../api-kit/code-block"
import { formatCount } from "../api-kit/format"
import { HttpStatus, InlineCode, MethodBadge } from "../api-kit/status-badge"
import type { HttpMethod, RateLimitWindow } from "../api-kit/types"
import { WINDOW_LABEL, WINDOW_UNIT } from "../api-usage-kit/rate-limit-parts"

// Copyright (c) 2026 AuthUI · rate-limits-explainer 1.0.0 · MIT License · https://authui.pro/license

/** The windows this card lists, in order. */
const WINDOWS: readonly RateLimitWindow["window"][] = ["minute", "day"]

const RESPONSE = `Content-Type: application/json
Retry-After: 23
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1795775425

{
  "error": "rate_limited",
  "message": "Too many requests",
  "request_id": "req_8KdR3c"
}`

/** Clients that wait Retry-After seconds and try again. */
const RETRY_SAMPLES: readonly CodeSample[] = [
  {
    value: "node",
    label: "Node.js",
    language: "js",
    code: `async function request(url, options, tries = 3) {
  const res = await fetch(url, options)
  if (res.status !== 429 || tries === 0) return res
  const wait = Number(res.headers.get("Retry-After") ?? 1)
  await new Promise((resolve) => setTimeout(resolve, wait * 1000))
  return request(url, options, tries - 1)
}`,
  },
  {
    value: "python",
    label: "Python",
    language: "python",
    code: `import time, requests

def call(url, headers, tries=3):
    res = requests.get(url, headers=headers)
    if res.status_code != 429 or tries == 0:
        return res
    time.sleep(int(res.headers.get("Retry-After", "1")))
    return call(url, headers, tries - 1)`,
  },
]

/** One limit a key has: 100 per minute. */
export interface KeyLimit {
  window: RateLimitWindow["window"]
  limit: number
}

export interface RateLimitsExplainerProps {
  /** The limits every key has (default 100 / min and 3,000 / day). */
  limits?: readonly KeyLimit[]
  /** When the daily window resets: "00:00 UTC". */
  dayResets?: string
  /** The request the sample response belongs to. */
  method?: HttpMethod
  path?: string
  /** The 429 response, headers then body. */
  response?: string
  /** Clients that back off; Node.js and Python by default. */
  samples?: readonly CodeSample[]
  locale?: string
  className?: string
}

/**
 * How rate limits work, for your docs: the limits per key, the exact 429 response with its
 * headers, a client that waits Retry-After, and a tip to slow down before the limit. Static: no
 * callbacks, just the numbers you pass.
 */
export function RateLimitsExplainer({
  limits = [
    { window: "minute", limit: 100 },
    { window: "day", limit: 3000 },
  ],
  dayResets = "00:00 UTC",
  method = "GET",
  path = "/v1/projects",
  response = RESPONSE,
  samples = RETRY_SAMPLES,
  locale = "en-US",
  className,
}: RateLimitsExplainerProps) {
  const titleId = useId()
  const shown = WINDOWS.flatMap((id) => limits.filter((limit) => limit.window === id))
  const first = shown[0]

  const responseView = (
    <div className="grid min-w-0 gap-4">
      <p className="text-muted-foreground text-[13px]">
        What <MethodBadge method={method} auto /> <InlineCode>{path}</InlineCode> returns when the{" "}
        {first ? WINDOW_LABEL[first.window].toLowerCase().replace("per ", "per-") : "rate"} limit
        runs out:
      </p>
      <CodeBlock
        code={response}
        language="json"
        header={<HttpStatus code={429} reason="Too Many Requests" />}
        wrap
        label="429 response"
      />
    </div>
  )

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "bg-card text-card-foreground grid w-full max-w-[45rem] grid-cols-[18.75rem_minmax(0,1fr)] overflow-hidden rounded-xl border text-sm shadow-sm max-sm:grid-cols-1",
        className,
      )}
    >
      <div className="bg-muted/50 grid content-start gap-4 border-r p-6 max-sm:border-r-0 max-sm:border-b">
        <ThrottledResponsesUiArt className="w-full" />
        <h2 id={titleId} className="text-base font-semibold">
          How rate limits work
        </h2>
        <p className="text-muted-foreground text-[13px]">
          {shown.length > 1
            ? `Each API key has ${shown.length === 2 ? "two" : String(shown.length)} limits. Go over either one and the API answers `
            : "Each API key has a limit. Go over it and the API answers "}
          <HttpStatus code={429} /> until that window resets.
        </p>
        <dl className="m-0 grid gap-2 text-[13px]">
          {shown.map((limit) => (
            <div
              key={limit.window}
              className="flex justify-between gap-2 border-b border-dashed pb-2"
            >
              <dt className="text-muted-foreground">{WINDOW_LABEL[limit.window]}</dt>
              <dd className="m-0 font-medium tabular-nums">
                {formatCount(limit.limit, locale)} / {WINDOW_UNIT[limit.window]}
              </dd>
            </div>
          ))}
          {shown.some((limit) => limit.window === "day") && (
            <div className="flex justify-between gap-2 border-b border-dashed pb-2">
              <dt className="text-muted-foreground">Day resets</dt>
              <dd className="m-0 font-medium tabular-nums">{dayResets}</dd>
            </div>
          )}
        </dl>
      </div>
      <div className="grid min-w-0 content-start gap-4 p-6">
        <Tabs defaultValue="response" className="min-w-0 gap-4">
          <TabsList className="h-8 w-full">
            <TabsTrigger value="response">Response</TabsTrigger>
            <TabsTrigger value="retry">Retry in code</TabsTrigger>
          </TabsList>
          <TabsContent value="response" className="min-w-0">
            {responseView}
          </TabsContent>
          <TabsContent value="retry" className="grid min-w-0 gap-4">
            <p className="text-muted-foreground text-[13px]">
              Wait the seconds in Retry-After, then send the same request again:
            </p>
            <CodeTabs samples={samples} wrap label="Retry samples" />
          </TabsContent>
        </Tabs>
        <p className="text-muted-foreground flex gap-2 rounded-lg border px-4 py-3 text-[13px]">
          <InfoIcon className="mt-0.5 size-4 flex-none" />
          <span>
            Wait <InlineCode>Retry-After</InlineCode> seconds, then retry. Watch{" "}
            <InlineCode>X-RateLimit-Remaining</InlineCode> to slow down before you hit the limit.
          </span>
        </p>
      </div>
    </section>
  )
}
