import { cn } from "@/lib/utils"

import type { Org, OrgTone } from "./types"

// Copyright (c) 2026 AuthUI · shared file ffee276e · MIT License · https://authui.pro/license

/** 24 · 32 · 40 · 56, rounded squares (people are round, organizations square). */
export type OrgAvatarSize = "sm" | "md" | "lg" | "xl"

const SIZE: Record<OrgAvatarSize, string> = {
  sm: "size-6 rounded-md text-xs",
  md: "size-8 rounded-lg text-sm",
  lg: "size-10 rounded-[10px] text-base",
  xl: "size-14 rounded-xl text-[22px]",
}

const TONE: Record<OrgTone, string> = {
  inverted: "bg-foreground text-background",
  neutral: "bg-muted text-foreground ring-border ring-1 ring-inset",
  indigo: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
  amber: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
  emerald: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  rose: "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-300",
  sky: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-300",
}

/**
 * An organization's logo, or its first letter on a tile in `tone` (default from `org.tone`,
 * else neutral). Decorative: the name is always written next to it.
 */
export function OrgAvatar({
  org,
  size = "md",
  className,
}: {
  org: Pick<Org, "name"> & Partial<Pick<Org, "logoUrl" | "tone">>
  size?: OrgAvatarSize
  className?: string
}) {
  if (org.logoUrl)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a logo URL from your backend
      <img
        src={org.logoUrl}
        alt=""
        className={cn("flex-none object-cover", SIZE[size], className)}
      />
    )
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid flex-none place-items-center font-semibold",
        SIZE[size],
        TONE[org.tone ?? "neutral"],
        className,
      )}
    >
      {org.name.trim().charAt(0).toUpperCase()}
    </span>
  )
}
