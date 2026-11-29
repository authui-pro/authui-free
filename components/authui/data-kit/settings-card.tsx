import type { ReactNode } from "react"

import { CheckIcon, CircleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file a750c7f2 · MIT License · https://authui.pro/license

/** A settings card: the card surface; its header, body and footer go inside. */
export function SettingsCard({
  labelledBy,
  className,
  children,
}: {
  labelledBy?: string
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

/** The card's title and the line under it; `aside` sits on the right. */
export function CardHeader({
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
        "flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4",
        className,
      )}
    >
      <div
        aria-live="polite"
        className="text-muted-foreground flex min-w-0 items-center gap-2 text-sm"
      >
        {status}
      </div>
      {children && <div className="ml-auto flex items-center gap-2">{children}</div>}
    </footer>
  )
}

/** What a footer says about saving: unsaved (amber dot), saving, saved (green check). */
export function SaveStatus({ state }: { state: "idle" | "dirty" | "saving" | "saved" }) {
  if (state === "dirty")
    return (
      <span className="flex items-center gap-2">
        <span aria-hidden="true" className="size-2 flex-none rounded-full bg-amber-500" />
        Unsaved changes
      </span>
    )
  if (state === "saving") return <span>Saving…</span>
  if (state === "saved")
    return (
      <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
        <CheckIcon className="size-4 flex-none" />
        Saved just now
      </span>
    )
  return null
}

/** An error for the whole block (from your backend), announced as it appears. */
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

/** A 36px (or 28px `small`) muted tile around an icon. */
export function IconTile({
  small = false,
  className,
  children,
}: {
  small?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-muted text-foreground grid flex-none place-items-center rounded-md",
        small ? "size-7 [&_svg]:size-3.5" : "size-9 [&_svg]:size-4",
        className,
      )}
    >
      {children}
    </span>
  )
}

/** A round 56px tile for a state's icon when pictures are off. */
export function StateIcon({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-muted text-foreground mx-auto grid size-14 place-items-center rounded-full [&_svg]:size-6",
        className,
      )}
    >
      {children}
    </span>
  )
}
