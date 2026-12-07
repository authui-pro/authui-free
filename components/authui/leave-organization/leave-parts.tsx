import { UsersIcon, FolderIcon, Building2Icon, ShieldIcon, CircleIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import type { LeaveLoss } from "./leave-organization-data"

// Copyright (c) 2026 AuthUI · shared file 4097dc6b · MIT License · https://authui.pro/license

/** The icon of a loss: people for a team, a folder for a project, a building for sign-in. */
export function LossIcon({ kind, className }: { kind: LeaveLoss["kind"]; className?: string }) {
  const icon =
    kind === "team" ? (
      <UsersIcon />
    ) : kind === "project" ? (
      <FolderIcon />
    ) : kind === "sign-in" ? (
      <Building2Icon />
    ) : kind === "role" ? (
      <ShieldIcon />
    ) : (
      <CircleIcon />
    )
  return (
    <span aria-hidden="true" className={cn("flex flex-none [&_svg]:size-4", className)}>
      {icon}
    </span>
  )
}

/** "You'll lose access to" and a bordered list: icon, what, a muted line. */
export function LossList({
  losses,
  label = "You’ll lose access to",
  className,
}: {
  losses: readonly LeaveLoss[]
  label?: string
  className?: string
}) {
  if (!losses.length) return null
  return (
    <div className={cn("grid gap-2", className)}>
      <p className="m-0 text-sm font-medium">{label}</p>
      <ul className="m-0 grid list-none divide-y rounded-lg border p-0">
        {losses.map((loss) => (
          <li key={`${loss.kind}:${loss.title}`} className="flex items-start gap-3 p-3 text-sm">
            <LossIcon kind={loss.kind} className="text-muted-foreground mt-0.5" />
            <div className="grid gap-0.5">
              <span>{loss.title}</span>
              {loss.detail && (
                <span className="text-muted-foreground text-[13px]">{loss.detail}</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
