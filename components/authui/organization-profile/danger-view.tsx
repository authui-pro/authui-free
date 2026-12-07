import type { ReactNode } from "react"

import { LockIcon, ChevronLeftIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file f1b77594 · MIT License · https://authui.pro/license

/**
 * The Danger zone: what deleting the organization takes (`summary`), Back to profile and Delete
 * organization… (opens your Delete organization flow; off unless `canDelete`). Without
 * `canDelete` (the viewer isn't the owner) a note says only the owner can.
 */
export function DangerView({
  organizationName,
  summary,
  canDelete = false,
  onBack,
  onDeleteOrganization,
  className,
}: {
  organizationName: string
  /** "14 people lose access, 5 projects are deleted. You can restore it for 14 days." */
  summary?: ReactNode
  canDelete?: boolean
  onBack: () => void
  onDeleteOrganization?: () => void
  className?: string
}) {
  return (
    <section
      aria-label="Danger zone"
      className={cn(
        "bg-card text-card-foreground grid w-full gap-4 rounded-xl border border-red-600/30 p-6 text-sm shadow-sm dark:border-red-400/30",
        className,
      )}
    >
      <div className="grid gap-2">
        <h3 className="m-0 text-base font-semibold text-red-700 dark:text-red-400">Danger zone</h3>
        <p className="text-muted-foreground m-0 leading-relaxed">
          Delete {organizationName} and everything in it{summary ? <>: {summary}</> : "."}
        </p>
        {!canDelete && (
          <p className="text-muted-foreground m-0 flex items-center gap-1.5 text-[13px] [&_svg]:size-3.5">
            <LockIcon />
            Only the owner can do this.
          </p>
        )}
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onBack}>
          <ChevronLeftIcon />
          Back to profile
        </Button>
        {onDeleteOrganization && (
          <Button
            type="button"
            variant="outline"
            disabled={!canDelete}
            className="border-red-600/30 text-red-700 hover:bg-red-500/10 hover:text-red-700 dark:border-red-400/30 dark:text-red-400 dark:hover:text-red-400"
            onClick={onDeleteOrganization}
          >
            Delete organization…
          </Button>
        )}
      </div>
    </section>
  )
}
