import { cn } from "@/lib/utils"

import { AVATAR_SIZE, MemberAvatar, type AvatarSize } from "./member-avatar"
import type { Person } from "./types"

// Copyright (c) 2026 AuthUI · shared file a7b8c06f · MIT License · https://authui.pro/license

/**
 * Overlapping avatars (each ringed in the card colour) and "+N" for the rest: `max` shown of
 * `people`, or of `total` when the list is only the first few. `label` names the group for
 * screen readers ("12 members"). A person with `dim` (suspended) is greyed out.
 */
export function AvatarStack({
  people,
  max = 4,
  total,
  size = "sm",
  label,
  className,
}: {
  people: readonly (Pick<Person, "id" | "name"> & { avatarUrl?: string | null; dim?: boolean })[]
  max?: number
  total?: number
  size?: AvatarSize
  label?: string
  className?: string
}) {
  const shown = people.slice(0, max)
  const rest = (total ?? people.length) - shown.length
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      className={cn("inline-flex flex-none items-center", className)}
    >
      {shown.map((person, index) => (
        <MemberAvatar
          key={person.id}
          person={person}
          size={size}
          dim={person.dim === true}
          className={cn("ring-card rounded-full ring-2", index > 0 && "-ml-2")}
        />
      ))}
      {rest > 0 && (
        <span
          aria-hidden={label ? true : undefined}
          className={cn(
            "bg-muted text-muted-foreground ring-card -ml-2 grid min-w-fit place-items-center rounded-full px-1.5 font-medium tabular-nums ring-2",
            AVATAR_SIZE[size],
          )}
        >
          +{rest}
        </span>
      )}
    </span>
  )
}
