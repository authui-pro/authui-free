"use client"

import { CheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import type { AiError } from "../ai-kit/ai-error"
import { ErrorText } from "../ai-kit/error-text"
import { TeamGateIsoArt } from "../illustrations/team-gate-iso-art"
import type { PlanOffer } from "./models"

// Copyright (c) 2026 AuthUI · shared file 911f751c · MIT License · https://authui.pro/license

/**
 * "Upgrade Example Inc. to Team?": an isometric gate, what the plan adds, Not now / Upgrade. The
 * upgrade itself is `onUpgrade` (the block runs your callback and shows "You're on Team").
 */
export function UpgradeDialog({
  open,
  onOpenChange,
  offer,
  onUpgrade,
  pending,
  error,
  onComparePlans,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  offer: PlanOffer
  onUpgrade: () => void
  pending?: boolean
  error?: AiError | null
  /** Opens Compare plans; without it, no link. */
  onComparePlans?: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <TeamGateIsoArt className="mx-auto" />
        <DialogHeader>
          <DialogTitle>
            Upgrade {offer.workspaceName ?? "your workspace"} to {offer.plan}?
          </DialogTitle>
          <DialogDescription>{offer.pitch}</DialogDescription>
        </DialogHeader>
        <ul className="m-0 grid list-none gap-2 p-0 text-sm">
          {offer.perks.map((perk) => (
            <li key={perk} className="flex items-start gap-2">
              <span className="mt-0.5 text-emerald-600 dark:text-emerald-400 [&_svg]:size-4">
                <CheckIcon />
              </span>
              {perk}
            </li>
          ))}
        </ul>
        <ErrorText error={error} />
        <DialogFooter className="items-center sm:justify-between">
          {onComparePlans ? (
            <Button
              type="button"
              variant="link"
              className="-ml-1.5 h-auto rounded-md px-1.5 py-0.5 text-[13px]"
              onClick={onComparePlans}
            >
              Compare plans
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Not now
            </Button>
            <Button type="button" disabled={pending} onClick={onUpgrade}>
              Upgrade to {offer.plan}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
