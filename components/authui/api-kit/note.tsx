import type { ReactNode } from "react"

import { TriangleAlertIcon, CircleAlertIcon, InfoIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { TONE_SOFT, TONE_TEXT } from "./tones"

// Copyright (c) 2026 AuthUI · shared file b3f90603 · MIT License · https://authui.pro/license

export type NoteTone = "warn" | "bad" | "info"

const BORDER: Record<NoteTone, string> = {
  warn: "border-amber-700/30 dark:border-amber-400/30",
  bad: "border-red-700/30 dark:border-red-400/30",
  info: "border-blue-700/30 dark:border-blue-400/30",
}

/** The light tint behind ordinary text. */
const TINT: Record<NoteTone, string> = {
  warn: "bg-amber-500/10 dark:bg-amber-500/10",
  bad: "bg-red-500/10 dark:bg-red-500/10",
  info: "bg-blue-500/10 dark:bg-blue-500/10",
}

const ICON_CLASS = "mt-0.5 size-4 flex-none"

const ICONS: Record<NoteTone, ReactNode> = {
  warn: (
    <TriangleAlertIcon className={ICON_CLASS} />
  ),
  bad: (
    <CircleAlertIcon className={ICON_CLASS} />
  ),
  info: (
    <InfoIcon className={ICON_CLASS} />
  ),
}

/**
 * A tinted, bordered callout (13px) with the tone's icon: "We won't show this key again.", a fix
 * hint under a failed call, a request error. By default the text is ordinary (title in the
 * foreground, `children` muted) on a light tint; `colored` puts all of it in the tone on the
 * badge tint (`TONE_SOFT`). The title runs inline before `children`, or above them with `stack`.
 * `icon` replaces the tone's icon (`false`: none); pass it `mt-0.5 size-4 flex-none`.
 * `role="alert"` for an error that just appeared, otherwise a `note`.
 */
export function Note({
  tone,
  icon,
  title,
  colored = false,
  stack = false,
  role = "note",
  className,
  children,
}: {
  tone: NoteTone
  icon?: ReactNode
  title?: ReactNode
  colored?: boolean
  stack?: boolean
  role?: "note" | "alert"
  className?: string
  children?: ReactNode
}) {
  const shownIcon = icon === undefined ? ICONS[tone] : icon
  const heading = title && (
    <span className={cn("font-semibold", !colored && "text-foreground", stack && "block")}>
      {title}
    </span>
  )
  const body = children && (
    <span className={cn(!colored && "text-muted-foreground", stack && "block")}>{children}</span>
  )
  return (
    <div
      role={role}
      className={cn(
        "flex gap-2 rounded-lg border p-3 text-[13px] leading-5",
        BORDER[tone],
        colored ? TONE_SOFT[tone] : TINT[tone],
        className,
      )}
    >
      {shownIcon && <span className={cn("contents", TONE_TEXT[tone])}>{shownIcon}</span>}
      <p className={cn("m-0 min-w-0", stack && "grid gap-0.5")}>
        {heading}
        {heading && body && !stack && " "}
        {body}
      </p>
    </div>
  )
}
