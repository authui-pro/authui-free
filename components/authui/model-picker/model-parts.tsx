"use client"

import type { ReactNode } from "react"

import { ZapIcon, ImageIcon, LightbulbIcon, SparklesIcon, LockIcon, CheckIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

import type { AiError } from "../ai-kit/ai-error"
import { ErrorText } from "../ai-kit/error-text"
import { TeamOnIsoArt } from "../illustrations/team-on-iso-art"
import { formatCredits, type AiModel, type PlanOffer, type UpgradeReceipt } from "./models"

// Copyright (c) 2026 AuthUI · shared file f8655e1a · MIT License · https://authui.pro/license

/** A model's mark: its icon on a soft tile (20px). */
export function ModelMark({ model, className }: { model: AiModel; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-muted text-foreground grid size-5 shrink-0 place-items-center rounded-md [&_svg]:size-3.5",
        className,
      )}
    >
      {model.mark === "zap" ? (
        <ZapIcon />
      ) : model.mark === "image" ? (
        <ImageIcon />
      ) : model.mark === "lightbulb" ? (
        <LightbulbIcon />
      ) : (
        <SparklesIcon />
      )}
    </span>
  )
}

/** The plan gate on a locked model: a lock and the plan's name ("Team"). */
export function PlanBadge({ plan, className }: { plan: string; className?: string }) {
  return (
    <Badge variant="outline" className={cn("gap-1 font-medium [&_svg]:size-3", className)}>
      <LockIcon />
      {plan}
    </Badge>
  )
}

/** A label beside a model's name ("Default", "New"): "New" is tinted. */
export function ModelBadge({ label }: { label: string }) {
  return label === "New" ? (
    <Badge className="border-transparent bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
      {label}
    </Badge>
  ) : (
    <Badge variant="secondary">{label}</Badge>
  )
}

function Cell({ value }: { value: string | boolean }) {
  if (typeof value === "string") return <>{value}</>
  return value ? (
    <span className="text-foreground [&_svg]:size-4">
      <CheckIcon />
      <span className="sr-only">Included</span>
    </span>
  ) : (
    <span className="text-muted-foreground">
      <span aria-hidden="true">—</span>
      <span className="sr-only">Not included</span>
    </span>
  )
}

/** "Compare models": each model, what it is best for and its credits per message. */
export function CompareModelsSheet({
  open,
  onOpenChange,
  models,
  plan,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  models: readonly AiModel[]
  /** The plan locked models need ("Team"), for their gate. */
  plan?: string
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Compare models</SheetTitle>
          <SheetDescription>
            A message costs the same whatever its length or effort.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-3 overflow-y-auto px-4">
          <Table className="table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[48%]">Model</TableHead>
                <TableHead>Best for</TableHead>
                <TableHead className="w-16 text-right">Credits</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {models.map((model) => (
                <TableRow key={model.id}>
                  <TableCell className="whitespace-normal">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                      <ModelMark model={model} />
                      {model.name}
                      {model.locked && plan && <PlanBadge plan={plan} />}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground whitespace-normal">
                    {model.bestFor ?? "—"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCredits(model.credits)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="text-muted-foreground m-0 text-[13px]">
            Credits per message. Model ids: {models.map((model) => model.id).join(", ")}.
          </p>
        </div>
        <SheetFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

/**
 * "Compare plans": the current plan beside the offered one. The offer's first row (credits) leads,
 * then a row per model, then the offer's other rows. Upgrade runs `onUpgrade`.
 */
export function ComparePlansSheet({
  open,
  onOpenChange,
  offer,
  models,
  onUpgrade,
  pending,
  error,
  onCompareModels,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  offer: PlanOffer
  models: readonly AiModel[]
  onUpgrade: () => void
  pending?: boolean
  error?: AiError | null
  /** Opens Compare models; without it, no link. */
  onCompareModels?: () => void
}) {
  const [first, ...rest] = offer.rows ?? []
  const rows = [
    ...(first ? [first] : []),
    ...models.map((model) => ({ feature: model.name, current: !model.locked, next: true })),
    ...rest,
  ]
  const workspace = offer.workspaceName ?? "Your workspace"
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Compare plans</SheetTitle>
          <SheetDescription>
            {workspace} is on {offer.currentPlan}. {offer.plan} adds{" "}
            {models
              .filter((model) => model.locked)
              .map((model) => model.name)
              .join(", ") || "more"}{" "}
            and more credits.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-3 overflow-y-auto px-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <span className="sr-only">Feature</span>
                </TableHead>
                <TableHead>{offer.currentPlan} · current</TableHead>
                <TableHead>{offer.plan}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.feature}>
                  <TableCell className="font-medium whitespace-normal">{row.feature}</TableCell>
                  <TableCell className="whitespace-normal">
                    <Cell value={row.current} />
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <Cell value={row.next} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {offer.note && <p className="text-muted-foreground m-0 text-[13px]">{offer.note}</p>}
          {onCompareModels && (
            <Button
              type="button"
              variant="link"
              className="-ml-1.5 h-auto justify-self-start rounded-md px-1.5 py-0.5 text-[13px]"
              onClick={onCompareModels}
            >
              Compare models
            </Button>
          )}
          <ErrorText error={error} />
        </div>
        <SheetFooter className="flex-row justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={pending} onClick={onUpgrade}>
            Upgrade to {offer.plan}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

/** "You're on Team": an isometric team with an open lock, what the workspace has now. */
export function UpgradedDialog({
  open,
  onOpenChange,
  plan,
  receipt,
  action,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  plan: string
  receipt: UpgradeReceipt | null
  /** The button: "Use Atlas Reasoning" / "Done". */
  action: ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <TeamOnIsoArt className="mx-auto" />
        <DialogHeader className="items-center text-center sm:text-center">
          <DialogTitle>You&apos;re on {plan}</DialogTitle>
          <DialogDescription>
            {receipt?.summary ?? `Your workspace is now on ${plan}.`}
          </DialogDescription>
        </DialogHeader>
        {receipt?.availableCredits !== undefined && (
          <p className="text-muted-foreground m-0 text-center text-[13px]">
            {formatCredits(receipt.availableCredits)} credits available
            {receipt.resetsOn && ` · resets ${receipt.resetsOn}`}
          </p>
        )}
        <DialogFooter className="sm:justify-center">{action}</DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
