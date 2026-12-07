import type { ReactNode } from "react"

import { CircleCheckIcon, TriangleAlertIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import type { ProfileSso } from "./organization-profile-data"
import type { SlugStatus } from "./use-slug-check"

// Copyright (c) 2026 AuthUI · shared file fee79402 · MIT License · https://authui.pro/license

/** The amber dot after a changed field's label. */
export function DirtyDot({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Changed"
      className={cn(
        "ml-2 inline-block size-1.5 flex-none rounded-full bg-amber-500 align-middle dark:bg-amber-400",
        className,
      )}
    />
  )
}

/** "app.example.com/" | example-inc: the URL name after a fixed prefix (mono). */
export function SlugInput({
  id,
  prefix,
  value,
  onChange,
  invalid = false,
  disabled = false,
  describedBy,
  autoFocus = false,
  className,
}: {
  id: string
  prefix: string
  value: string
  onChange: (value: string) => void
  invalid?: boolean
  disabled?: boolean
  describedBy?: string
  autoFocus?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        "border-input focus-within:border-ring focus-within:ring-ring/50 dark:bg-input/30 flex h-9 min-w-0 items-stretch overflow-hidden rounded-md border shadow-xs focus-within:ring-3",
        invalid &&
          "border-red-600 focus-within:border-red-600 focus-within:ring-red-600/20 dark:border-red-400 dark:focus-within:border-red-400 dark:focus-within:ring-red-400/30",
        disabled && "opacity-50",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="bg-muted text-muted-foreground flex flex-none items-center border-r px-3 font-mono text-[13px] max-sm:max-w-[45%] max-sm:truncate"
      >
        {prefix}
      </span>
      <Input
        id={id}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent font-mono text-[13px] shadow-none focus-visible:ring-0 disabled:opacity-100 dark:bg-transparent"
      />
    </div>
  )
}

/** "example-hq is available" (green), taken or invalid (red), "Checking…" (muted). */
export function SlugStatusLine({
  id,
  slug,
  status,
}: {
  id?: string
  slug: string
  status: SlugStatus
}) {
  if (status.state === "available")
    return (
      <p
        id={id}
        role="status"
        className="m-0 flex items-center gap-1.5 text-[13px] text-emerald-700 dark:text-emerald-400 [&_svg]:size-4"
      >
        <CircleCheckIcon />
        {slug} is available
      </p>
    )
  if (status.state === "taken" || status.state === "invalid")
    return (
      <p id={id} role="alert" className="m-0 text-[13px] text-red-700 dark:text-red-400">
        {status.state === "taken" ? `${slug} is taken` : status.message}
      </p>
    )
  if (status.state === "checking")
    return (
      <p id={id} role="status" className="text-muted-foreground m-0 text-[13px]">
        Checking…
      </p>
    )
  return null
}

/**
 * The amber "If you change the URL…" note: `lead` (what changes), then that old links redirect
 * for `days` days (`redirect`), then the new ACS URL to set at the identity provider (`sso`).
 */
export function SlugWarning({
  lead,
  redirect,
  days,
  sso,
  className,
}: {
  lead: ReactNode
  redirect: boolean
  days: number
  sso?: ProfileSso | null
  className?: string
}) {
  return (
    <div
      role="note"
      className={cn(
        "flex min-w-0 items-start gap-2 rounded-lg border border-amber-600/30 bg-amber-500/10 p-3 text-[13px] leading-normal text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200 [&_b]:font-medium [&>svg]:mt-px [&>svg]:size-4 [&>svg]:flex-none",
        className,
      )}
    >
      <TriangleAlertIcon />
      <p className="m-0 min-w-0">
        {lead}
        {redirect && ` Old links redirect to the new URL for ${days} days, then stop working.`}
        {sso &&
          ` SSO sign-in uses the new ACS URL: update it in ${sso.provider}. The old one keeps working for ${days} days.`}
      </p>
    </div>
  )
}
