"use client"

import type { ReactNode } from "react"

import { DownloadIcon, CheckIcon } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
import { cn } from "@/lib/utils"

import { ErrorText } from "../ai-kit/error-text"
import type { AiError } from "../ai-kit/ai-error"
import {
  TONE_BADGE,
  TONE_FILL,
  formatCount,
  formatTokens,
  initialsOf,
  modelFill,
  percentOf,
  toneOf,
  type MemberUsage,
  type ModelUsage,
} from "./usage"

// Copyright (c) 2026 AuthUI · shared file 402b20d5 · MIT License · https://authui.pro/license

/**
 * A credits meter in the usage tones (fine, warn from 80%, bad at the limit); `tick` marks the
 * 80% alert.
 */
export function UsageMeter({
  used,
  limit,
  tick = false,
  label = "Credits used",
  className,
}: {
  used: number
  limit: number
  tick?: boolean
  label?: string
  className?: string
}) {
  const percent = Math.min(100, limit > 0 ? (used / limit) * 100 : 100)
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={Math.min(used, limit)}
      className={cn("bg-muted relative h-2 w-full rounded-full", className)}
    >
      <div
        className={cn("h-full rounded-full", TONE_FILL[toneOf(used, limit)])}
        style={{ width: `${String(percent)}%` }}
      />
      {tick && (
        <span
          aria-hidden="true"
          className="bg-foreground/45 absolute -top-0.5 -bottom-0.5 left-[80%] w-0.5 rounded-full"
        />
      )}
    </div>
  )
}

/** "82%" in the meter's tone. */
export function UsageBadge({ used, limit }: { used: number; limit: number }) {
  return (
    <span
      className={cn(
        "rounded-md px-2 py-0.5 text-[13px] font-medium tabular-nums",
        TONE_BADGE[toneOf(used, limit)],
      )}
    >
      {percentOf(used, limit)}%
    </span>
  )
}

/** The big number: "1,640 of 2,000 credits", the badge at the end. */
export function UsageFigure({
  used,
  rest,
  badge,
  size = "lg",
  locale,
}: {
  used: number
  /** What follows the number: "of 2,000 credits". */
  rest: string
  badge?: ReactNode
  size?: "lg" | "md"
  locale?: string
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span
        className={cn(
          "font-semibold tracking-tight tabular-nums",
          size === "lg" ? "text-3xl" : "text-xl",
        )}
      >
        {formatCount(used, locale)}
      </span>
      <span className="text-muted-foreground text-sm">{rest}</span>
      {badge && <span className="ml-auto self-center">{badge}</span>}
    </div>
  )
}

/** A label and a value on one line, the value right-aligned. */
export function UsageRow({
  children,
  value,
  className,
}: {
  children: ReactNode
  value: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex items-center justify-between gap-3 text-sm", className)}>
      <span className="text-muted-foreground min-w-0">{children}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  )
}

function Caption({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground m-0 text-[13px] font-medium">{children}</p>
}

/**
 * The "Usage details" sheet: the meter, credits by model (a stacked bar and a row each), by
 * member and, when given, tokens. Export CSV renders when `onExportCsv` is given.
 */
export function UsageDetailsSheet({
  open,
  onOpenChange,
  title = "Usage details",
  description,
  used,
  limit,
  note,
  models,
  modelsCaption = "By model",
  members,
  tokens,
  onExportCsv,
  exporting = false,
  error,
  locale,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  /** "Example Inc. · Nov 1 – Nov 28, 2026". */
  description: string
  used: number
  limit: number
  /** Under the meter: "Resets Dec 1, 2026 · in 3 days". */
  note?: ReactNode
  models: readonly ModelUsage[]
  modelsCaption?: string
  members: readonly MemberUsage[]
  tokens?: { input: number; output: number }
  onExportCsv?: () => void
  exporting?: boolean
  error?: AiError | null
  locale?: string
}) {
  const total = models.reduce((sum, model) => sum + model.credits, 0)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 content-start gap-6 overflow-y-auto p-4">
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-semibold tabular-nums">
                {formatCount(used, locale)} of {formatCount(limit, locale)} credits
              </span>
              <UsageBadge used={used} limit={limit} />
            </div>
            <UsageMeter used={used} limit={limit} />
            {note && <p className="text-muted-foreground m-0 text-[13px]">{note}</p>}
          </div>
          <div className="grid gap-3">
            <Caption>{modelsCaption}</Caption>
            {total > 0 && (
              <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-full">
                {models.map((model, index) =>
                  model.credits > 0 ? (
                    <span
                      key={model.id}
                      className={modelFill(index)}
                      style={{ flexGrow: model.credits }}
                    />
                  ) : null,
                )}
              </div>
            )}
            {models.map((model, index) => (
              <div key={model.id} className="flex items-center gap-2 text-sm">
                <span className={cn("size-2 shrink-0 rounded-sm", modelFill(index))} />
                <span className="font-medium">{model.name}</span>
                <span className="text-muted-foreground text-[13px]">
                  {formatCount(model.requests, locale)} requests
                </span>
                <span className="ml-auto tabular-nums">{formatCount(model.credits, locale)}</span>
              </div>
            ))}
          </div>
          <div className="grid gap-3">
            <Caption>By member</Caption>
            {members.map((member) => (
              <div key={member.id} className="flex items-center gap-2 text-sm">
                <Avatar className="size-6">
                  <AvatarFallback className="text-[11px]">{initialsOf(member.name)}</AvatarFallback>
                </Avatar>
                <span className="font-medium">{member.name}</span>
                {member.role && (
                  <span className="text-muted-foreground text-[13px]">{member.role}</span>
                )}
                <span className="ml-auto tabular-nums">{formatCount(member.credits, locale)}</span>
              </div>
            ))}
          </div>
          {tokens && (
            <div className="grid gap-2">
              <Caption>Tokens</Caption>
              <UsageRow value={formatTokens(tokens.input, locale)}>Input</UsageRow>
              <UsageRow value={formatTokens(tokens.output, locale)}>Output</UsageRow>
            </div>
          )}
        </div>
        <SheetFooter className="border-t">
          <ErrorText error={error} />
          <div className="flex justify-end gap-2">
            {onExportCsv && (
              <Button type="button" variant="outline" disabled={exporting} onClick={onExportCsv}>
                <DownloadIcon />
                Export CSV
              </Button>
            )}
            <Button type="button" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

/** A ticked line of a plan's perks. */
function Point({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      <span className="mt-0.5 text-emerald-700 dark:text-emerald-400 [&_svg]:size-4">
        <CheckIcon />
      </span>
      <span>{children}</span>
    </li>
  )
}

/** "Upgrade Example Inc. to Team?": a picture, what the plan adds, Not now / Upgrade. */
export function UpgradeDialog({
  open,
  onOpenChange,
  art,
  title,
  description,
  points,
  confirm,
  onConfirm,
  pending = false,
  error,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  art?: ReactNode
  title: string
  description: string
  points: readonly string[]
  /** The button's text: "Upgrade to Team". */
  confirm: string
  onConfirm: () => void
  pending?: boolean
  error?: AiError | null
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {art && <div className="flex justify-center pt-2">{art}</div>}
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {points.length > 0 && (
          <ul className="m-0 grid list-none gap-2 p-0">
            {points.map((point) => (
              <Point key={point}>{point}</Point>
            ))}
          </ul>
        )}
        <ErrorText error={error} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Not now
          </Button>
          <Button type="button" disabled={pending} onClick={onConfirm}>
            {confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** "You're on Team": a picture, what the workspace has now, a line of numbers, Done. */
export function UpgradedDialog({
  open,
  onOpenChange,
  art,
  title,
  description,
  meta,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  art?: ReactNode
  title: string
  description: string
  /** "8,780 credits available · resets Dec 1, 2026". */
  meta?: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {art && <div className="flex justify-center pt-2">{art}</div>}
        <DialogHeader className="sm:text-center">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {meta && (
          <p className="text-muted-foreground m-0 text-center text-[13px] tabular-nums">{meta}</p>
        )}
        <DialogFooter className="sm:justify-center">
          <Button type="button" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
