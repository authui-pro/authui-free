import type { ReactNode } from "react"

import { FlaskConicalIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import { httpTone, methodTone, TONE_FILL, TONE_SOFT, type Tone } from "./tones"
import type { DeliveryStatus, EndpointStatus, Environment, HttpMethod } from "./types"

// Copyright (c) 2026 AuthUI · shared file 9a13ffd8 · MIT License · https://authui.pro/license

const BADGE = "h-[22px] gap-1 rounded-md px-2 text-xs font-medium whitespace-nowrap"

/**
 * A 22px label badge: plan words, codes, counts (`neutral`), or a tone (`ok` / `warn` / `bad` /
 * `info`), e.g. "Full access", "Revoked" (bad). `outline` = a border, no fill. Entity states
 * (endpoint, delivery) use `StatusDot` instead.
 */
export function ApiBadge({
  tone = "neutral",
  outline = false,
  className,
  children,
}: {
  tone?: Tone
  outline?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <Badge
      variant={outline ? "outline" : "secondary"}
      className={cn(
        BADGE,
        "[&_svg]:size-3",
        !outline && ["border-transparent", TONE_SOFT[tone]],
        className,
      )}
    >
      {children}
    </Badge>
  )
}

/** A stored key as "sk_live_…a91f"; `dim` = revoked or expired (struck through, muted). */
export function KeyPrefix({
  prefix,
  last4,
  dim = false,
  className,
}: {
  prefix: string
  last4: string
  dim?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        "bg-muted/50 inline-flex h-[22px] items-center rounded-md border px-2 font-mono text-xs whitespace-nowrap tabular-nums",
        dim
          ? "text-muted-foreground decoration-muted-foreground/60 line-through"
          : "text-foreground",
        className,
      )}
    >
      {prefix}…{last4}
    </span>
  )
}

/** "Live" (dot, ok) or "Test" (flask, warn); `dim` for a revoked or expired key. */
export function EnvBadge({
  environment,
  dim = false,
  className,
}: {
  environment: Environment
  dim?: boolean
  className?: string
}) {
  const label = environment === "live" ? "Live" : "Test"
  if (dim)
    return (
      <ApiBadge outline className={cn("text-muted-foreground", className)}>
        {label}
      </ApiBadge>
    )
  return (
    <ApiBadge tone={environment === "live" ? "ok" : "warn"} className={className}>
      {environment === "live" ? (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      ) : (
        <FlaskConicalIcon />
      )}
      {label}
    </ApiBadge>
  )
}

/**
 * The test-mode strip: "Test mode · You're viewing test data" and a way out. `onSwitch` adds a
 * "Switch to live" link (or pass your own `action`); `top` = a full-width strip across the top of
 * the app instead of a rounded bar.
 */
export function TestModeBar({
  onSwitch,
  switchLabel = "Switch to live",
  action,
  top = false,
  className,
  children = "You're viewing test data",
}: {
  onSwitch?: () => void
  switchLabel?: string
  action?: ReactNode
  top?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex min-h-8 items-center gap-2 px-3 py-1 text-[13px]",
        TONE_SOFT.warn,
        top
          ? "justify-center border-b border-amber-700/30 dark:border-amber-400/30"
          : "rounded-lg border border-amber-700/30 dark:border-amber-400/30",
        className,
      )}
    >
      <FlaskConicalIcon className="size-4 flex-none" />
      <span className="min-w-0">
        <b className="font-semibold">Test mode</b> · {children}
      </span>
      {!top && <span className="flex-1" />}
      {action ??
        (onSwitch && (
          <Button
            type="button"
            variant="link"
            onClick={onSwitch}
            className="h-auto p-0 text-[13px] font-medium text-inherit underline underline-offset-3"
          >
            {switchLabel}
          </Button>
        ))}
    </div>
  )
}

/**
 * An HTTP status: "200" ok, "301" neutral, "429" / "404" warn, "500" bad; null = no response
 * ("ERR", bad). `reason` is muted text beside it: "OK · 182 ms".
 */
export function HttpStatus({
  code,
  reason,
  className,
}: {
  code: number | null
  reason?: ReactNode
  className?: string
}) {
  const badge = (
    <span
      className={cn(
        "inline-flex h-[22px] flex-none items-center rounded-md px-1.5 font-mono text-xs font-medium tabular-nums",
        TONE_SOFT[httpTone(code)],
        !reason && className,
      )}
    >
      {code ?? "ERR"}
    </span>
  )
  if (!reason) return badge
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2", className)}>
      {badge}
      <span className="text-muted-foreground truncate text-[13px]">{reason}</span>
    </span>
  )
}

/** GET (info), POST (ok), PUT / PATCH (warn), DELETE (bad); 60px wide so list columns line up. */
export function MethodBadge({
  method,
  auto = false,
  className,
}: {
  method: HttpMethod
  /** No fixed width (in prose). */
  auto?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] flex-none items-center justify-center rounded-md px-1.5 font-mono text-xs font-semibold",
        !auto && "min-w-[60px]",
        TONE_SOFT[methodTone(method)],
        className,
      )}
    >
      {method}
    </span>
  )
}

/** The dot tones of `StatusDot`: a tone, or `off` (hollow dot, muted label). */
export type StatusTone = Tone | "off"

/**
 * An entity's state as a dot + label in an outlined 22px badge ("● Active"); `bad` also turns
 * the label red. `bare` drops the outline for dense rows.
 */
export function StatusDot({
  tone,
  bare = false,
  className,
  children,
}: {
  tone: StatusTone
  bare?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex flex-none items-center gap-1.5 text-xs font-medium whitespace-nowrap",
        bare ? "h-auto" : "h-[22px] rounded-md border px-2",
        tone === "bad"
          ? "border-red-700/35 text-red-700 dark:border-red-400/35 dark:text-red-400"
          : tone === "off"
            ? "text-muted-foreground"
            : "text-foreground",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-2 flex-none rounded-full",
          tone === "off"
            ? "border-muted-foreground border-[1.5px]"
            : tone === "neutral"
              ? "bg-muted-foreground"
              : TONE_FILL[tone],
        )}
      />
      {children}
    </span>
  )
}

const ENDPOINT: Record<EndpointStatus, [StatusTone, string]> = {
  active: ["ok", "Active"],
  retrying: ["warn", "Retrying"],
  failing: ["bad", "Failing"],
  disabled: ["off", "Disabled"],
}

/** A webhook endpoint's state: Active, Retrying, Failing, Disabled. */
export function EndpointStatusBadge({
  status,
  bare,
  className,
}: {
  status: EndpointStatus
  bare?: boolean
  className?: string
}) {
  const [tone, label] = ENDPOINT[status]
  return (
    <StatusDot tone={tone} bare={bare} className={className}>
      {label}
    </StatusDot>
  )
}

const DELIVERY: Record<DeliveryStatus, [StatusTone, string]> = {
  delivered: ["ok", "Delivered"],
  retrying: ["warn", "Retrying"],
  failed: ["bad", "Failed"],
  pending: ["neutral", "Pending"],
}

/** A delivery's state: Delivered, Retrying, Failed, Pending. */
export function DeliveryStatusBadge({
  status,
  bare,
  className,
}: {
  status: DeliveryStatus
  bare?: boolean
  className?: string
}) {
  const [tone, label] = DELIVERY[status]
  return (
    <StatusDot tone={tone} bare={bare} className={className}>
      {label}
    </StatusDot>
  )
}

/** A short code chip in prose: "Type <InlineCode>Production server</InlineCode> to confirm". */
export function InlineCode({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <code
      className={cn(
        "bg-muted/50 text-foreground rounded border px-1 font-mono text-xs whitespace-nowrap",
        className,
      )}
    >
      {children}
    </code>
  )
}
