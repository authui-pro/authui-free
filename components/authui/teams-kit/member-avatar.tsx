import { MailIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

import { initials } from "./format"
import type { Person } from "./types"

// Copyright (c) 2026 AuthUI · shared file 6f9c2a65 · MIT License · https://authui.pro/license

/** 20 (chips) · 24 (tables, stacks) · 32 (lists, menus) · 40 (sheet headers) · 56 (pages). */
export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl"

export const AVATAR_SIZE: Record<AvatarSize, string> = {
  xs: "size-5 text-[10px]",
  sm: "size-6 text-[11px]",
  md: "size-8 text-xs",
  lg: "size-10 text-sm",
  xl: "size-14 text-lg",
}

/**
 * A person's picture (shadcn/ui `Avatar`): `avatarUrl` when they have one, their initials until
 * it loads or without it. `dim` greys out a suspended person; `presence` adds a green (or grey,
 * `"away"`) dot.
 */
export function MemberAvatar({
  person,
  size = "md",
  dim = false,
  presence,
  className,
}: {
  person: Pick<Person, "name"> & { avatarUrl?: string | null }
  size?: AvatarSize
  dim?: boolean
  presence?: "online" | "away"
  className?: string
}) {
  const avatar = (
    <Avatar
      className={cn(AVATAR_SIZE[size], dim && "opacity-55 grayscale", !presence && className)}
    >
      {person.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" />}
      <AvatarFallback className="font-medium">{initials(person.name)}</AvatarFallback>
    </Avatar>
  )
  if (!presence) return avatar
  return (
    <span className={cn("relative inline-flex flex-none", className)}>
      {avatar}
      <span
        aria-label={presence === "online" ? "Online" : "Away"}
        className={cn(
          "ring-card absolute -right-px -bottom-px size-2.5 rounded-full ring-2",
          presence === "online" ? "bg-emerald-600 dark:bg-emerald-400" : "bg-muted-foreground",
        )}
      />
    </span>
  )
}

/** An address that is no person yet (finance@example.com): a mail tile the size of an avatar. */
export function MailAvatar({ size = "md", className }: { size?: AvatarSize; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "border-input text-muted-foreground grid flex-none place-items-center rounded-full border border-dashed [&_svg]:size-1/2",
        AVATAR_SIZE[size],
        className,
      )}
    >
      <MailIcon />
    </span>
  )
}
