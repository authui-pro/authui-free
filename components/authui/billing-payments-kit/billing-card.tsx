import type { ReactNode } from "react"

import { LockIcon, SendIcon, CircleAlertIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 2f5371c2 · MIT License · https://authui.pro/license

/** A billing card: the card surface; its header, body and footer go inside. */
export function BillingCard({
  labelledBy,
  busy,
  className,
  children,
}: {
  labelledBy?: string
  busy?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={labelledBy}
      aria-busy={busy || undefined}
      className={cn(
        "bg-card text-card-foreground w-full overflow-hidden rounded-xl border text-sm shadow-sm",
        className,
      )}
    >
      {children}
    </section>
  )
}

/** The card's title and the line under it; `aside` sits on the right. */
export function BillingCardHeader({
  id,
  title,
  description,
  aside,
  className,
}: {
  id?: string
  title: ReactNode
  description?: ReactNode
  aside?: ReactNode
  className?: string
}) {
  return (
    <header className={cn("flex flex-wrap items-start justify-between gap-4 p-6", className)}>
      <div className="grid min-w-0 flex-1 basis-60 gap-1.5">
        <h2 id={id} className="text-base leading-none font-semibold">
          {title}
        </h2>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </div>
      {aside && <div className="flex flex-none flex-wrap items-center gap-2">{aside}</div>}
    </header>
  )
}

/** The card's footer: a muted note on the left, the actions on the right. */
export function BillingCardFooter({
  status,
  children,
  className,
}: {
  status?: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <footer
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4",
        className,
      )}
    >
      <div aria-live="polite" className="text-muted-foreground min-w-0 text-sm">
        {status}
      </div>
      {children && (
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">{children}</div>
      )}
    </footer>
  )
}

/** How a badge reads: a neutral fact, the one highlight, a good / warning / bad state, a mark. */
export type BadgeTone = "neutral" | "primary" | "ok" | "warn" | "danger" | "outline"

const TONE: Record<BadgeTone, string> = {
  neutral: "",
  primary: "",
  ok: "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  warn: "bg-orange-500/12 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400",
  danger: "",
  outline: "",
}

/** A status badge (Default, Backup, Paid, Expires soon, View only…): 12px, a squared corner. */
export function StatusBadge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}) {
  return (
    <Badge
      variant={
        tone === "primary"
          ? "default"
          : tone === "danger"
            ? "destructive"
            : tone === "outline"
              ? "outline"
              : "secondary"
      }
      className={cn("rounded-md tabular-nums", TONE[tone], className)}
    >
      {children}
    </Badge>
  )
}

/** The "View only" badge members see in the card header. */
export function ViewOnlyBadge() {
  return (
    <StatusBadge tone="outline">
      <LockIcon />
      View only
    </StatusBadge>
  )
}

/** A 44px round tile around a state's icon: what shows when pictures are off. */
export function IconCircle({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-muted text-foreground grid size-11 flex-none place-items-center rounded-full border [&_svg]:size-5",
        className,
      )}
    >
      {children}
    </span>
  )
}

/** What members see instead of the actions: who manages billing, and one way to ask them. */
export function ReadOnlyFooter({
  contact,
  onAsk,
  className,
}: {
  /** The person who manages billing, e.g. "Jordan Doe". */
  contact: string
  onAsk?: () => void
  className?: string
}) {
  return (
    <BillingCardFooter
      className={className}
      status={
        <>
          <span className="block">Billing contact: {contact} (owner)</span>
          <span className="block">Only owners and billing admins can change billing.</span>
        </>
      }
    >
      {onAsk && (
        <Button type="button" variant="outline" onClick={onAsk}>
          <SendIcon />
          Ask {contact}
        </Button>
      )}
    </BillingCardFooter>
  )
}

/** An error from your backend, announced as it appears. */
export function ActionError({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      role="alert"
      className={cn(
        "bg-destructive/10 text-destructive flex items-start gap-2 rounded-md px-3 py-2 text-sm",
        className,
      )}
    >
      <CircleAlertIcon className="mt-0.5 size-4 flex-none" />
      <span>{children}</span>
    </p>
  )
}
