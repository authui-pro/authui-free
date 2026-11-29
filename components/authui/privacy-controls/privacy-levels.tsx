import { GlobeIcon, UsersIcon, LockIcon } from "lucide-react"
// Copyright (c) 2026 AuthUI · shared file 71d06c0d · MIT License · https://authui.pro/license

/** Who can see a profile. */
export type ProfileVisibility = "public" | "members" | "private"

/** Each visibility level's name and what it means. */
export const VISIBILITY: Record<ProfileVisibility, { label: string; description: string }> = {
  public: { label: "Public", description: "Anyone with a link to your profile" },
  members: { label: "Workspace members", description: "People in workspaces you belong to" },
  private: { label: "Only me", description: "Others see your name, nothing else" },
}

/** A visibility level's icon: a globe, people, a lock. */
export function VisibilityIcon({
  level,
  className,
}: {
  level: ProfileVisibility
  className?: string
}) {
  if (level === "public")
    return (
      <GlobeIcon className={className} />
    )
  if (level === "members")
    return (
      <UsersIcon className={className} />
    )
  return (
    <LockIcon className={className} />
  )
}
