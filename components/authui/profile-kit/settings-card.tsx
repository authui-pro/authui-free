import type { ReactNode } from "react"

import { CircleAlertIcon, CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file c7648a28 · MIT License · https://authui.pro/license

/** A settings card: the card surface, its header, rows and footer go inside. */
export function SettingsCard({
  labelledBy,
  className,
  children,
}: {
  labelledBy: string
  className?: string
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={cn(
        "bg-card text-card-foreground w-full overflow-hidden rounded-xl border text-sm shadow-sm",
        className,
      )}
    >
      {children}
    </section>
  )
}

/** The card's title and the line under it; `aside` sits on the right (a switch, tabs). */
export function CardHeader({
  id,
  title,
  description,
  aside,
  className,
}: {
  id: string
  title: ReactNode
  description?: ReactNode
  aside?: ReactNode
  className?: string
}) {
  return (
    <header className={cn("flex items-start justify-between gap-4 p-6", className)}>
      <div className="grid min-w-0 gap-1.5">
        <h2 id={id} className="text-base leading-none font-semibold">
          {title}
        </h2>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </div>
      {aside && <div className="flex flex-none items-center gap-2">{aside}</div>}
    </header>
  )
}

/** The card's footer: a status on the left, the actions on the right. */
export function CardFooter({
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
        "bg-muted/40 flex flex-wrap items-center justify-between gap-3 border-t px-6 py-3",
        className,
      )}
    >
      <div className="text-muted-foreground flex min-w-0 items-center gap-2 text-sm">{status}</div>
      {children && <div className="ml-auto flex items-center gap-2">{children}</div>}
    </footer>
  )
}

/** A dot before a footer status: amber while something is unsaved. */
export function StatusDot({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "size-2 flex-none rounded-full",
        on ? "bg-amber-500" : "bg-muted-foreground/40",
      )}
    />
  )
}

/** An error for the whole form (from the server), announced as it appears. */
export function FormError({ children, className }: { children: ReactNode; className?: string }) {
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

/** A field's error line (give it the id the field's `aria-describedby` names). */
export function FieldMessage({
  id,
  error = false,
  children,
}: {
  id?: string
  error?: boolean
  children: ReactNode
}) {
  return (
    <p
      id={id}
      className={cn(
        "flex items-center gap-1.5 text-xs",
        error ? "text-destructive" : "text-emerald-600 dark:text-emerald-400",
      )}
    >
      {error ? (
        <CircleAlertIcon className="size-3.5 flex-none" />
      ) : (
        <CheckIcon className="size-3.5 flex-none" />
      )}
      {children}
    </p>
  )
}

/** "Saved", with a tick: shown after a field or row saved on its own. */
export function SavedHint({ className }: { className?: string }) {
  return (
    <span
      role="status"
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400",
        className,
      )}
    >
      <CheckIcon className="size-3.5" />
      Saved
    </span>
  )
}

/** The icon in a circle that stands in for a picture when illustrations are off. */
export function IconCircle({
  tone = "muted",
  className,
  children,
}: {
  tone?: "muted" | "done" | "warn"
  className?: string
  children: ReactNode
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mx-auto grid size-12 place-items-center rounded-full [&_svg]:size-5",
        tone === "done"
          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
          : tone === "warn"
            ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
            : "bg-muted text-foreground",
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Initials from a name: the first letters of the first and last words ("Jordan Doe" → "JD"). */
export function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = words[0]?.[0] ?? "?"
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : ""
  return (first + last).toUpperCase()
}
