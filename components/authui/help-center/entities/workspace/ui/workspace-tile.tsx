import { cn } from "@/lib/utils"

import type { Workspace } from "../../../shared/api/workspaces"

// Copyright (c) 2026 AuthUI · shared file a4921f3c · MIT License · https://authui.pro/license

const WORKSPACE_TONE: Record<Workspace["tone"], string> = {
  green: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
}

/** A workspace's letter tile. */
export function WorkspaceTile({
  workspace,
  className,
}: {
  workspace: Workspace
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-md text-xs font-bold",
        WORKSPACE_TONE[workspace.tone],
        className,
      )}
    >
      {workspace.initials}
    </span>
  )
}
