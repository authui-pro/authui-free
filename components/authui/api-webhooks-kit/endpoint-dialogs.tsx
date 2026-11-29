"use client"

import { useId, useState, type ReactNode } from "react"

import { CheckIcon } from "lucide-react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import { cn } from "@/lib/utils"

import { ErrorText } from "../api-kit/error-text"
import { formatCount, formatDate, formatDay } from "../api-kit/format"
import { InlineCode } from "../api-kit/status-badge"
import type { WebhookEndpoint } from "../api-kit/types"
import { useApiAction, type ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"

// Copyright (c) 2026 AuthUI · shared file 13fdf99d · MIT License · https://authui.pro/license

/** "https://ops.example.com/hook/" → "ops.example.com/hook": how people name an endpoint. */
export function endpointName(url: string): string {
  return url.replace(/^[a-z]+:\/\//i, "").replace(/\/+$/, "")
}

/** What to do with the events that piled up while an endpoint was off. */
export interface EnableChoice {
  pending: "send" | "skip"
  /** Send a test event before the pending ones. */
  sendTest: boolean
}

interface DialogProps {
  endpoint: WebhookEndpoint
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Default "en-US". */
  locale?: string
}

const DAY = 86400

/** A bordered list of facts: "Events 9", "Failing since Nov 26, 2026". */
function Facts({ rows }: { rows: readonly (readonly [string, ReactNode])[] }) {
  return (
    <dl className="m-0 divide-y rounded-lg border text-sm">
      {rows.map(([name, value]) => (
        <div key={name} className="flex items-center justify-between gap-4 px-3 py-2.5">
          <dt className="text-muted-foreground">{name}</dt>
          <dd className="m-0 font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const eventsCount = (endpoint: WebhookEndpoint, locale: string) =>
  endpoint.events.includes("*") ? "All" : formatCount(endpoint.events.length, locale)

/**
 * "Disable staging.example.com/webhooks?": we stop sending, new events are kept `keepDays` days
 * so they can be sent later. `onDisable` runs while the dialog stays open; it closes on success.
 */
export function DisableEndpointDialog({
  endpoint,
  open,
  onOpenChange,
  onDisable,
  keepDays = 7,
  now: nowProp,
  locale = "en-US",
}: DialogProps & {
  onDisable: () => ApiResult
  keepDays?: number
  /** Unix seconds; default the current time. */
  now?: number
}) {
  const now = useNow(nowProp)
  const { pending, error, setError, run } = useApiAction()
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        setError(null)
        onOpenChange(next)
      }}
    >
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="[overflow-wrap:anywhere]">
            Disable {endpointName(endpoint.url)}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            We&apos;ll stop sending events. New events are kept for {keepDays} days (until{" "}
            {formatDate(now + keepDays * DAY, { locale })}) so you can send them later.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Facts
          rows={[
            ["Events", eventsCount(endpoint, locale)],
            ...(endpoint.failingSince
              ? [["Failing since", formatDate(endpoint.failingSince, { locale })] as const]
              : []),
            ["Pending now", formatCount(endpoint.pendingCount ?? 0, locale)],
          ]}
        />
        <ErrorText error={error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() => {
              void run(onDisable).then((ok) => {
                if (ok) onOpenChange(false)
              })
            }}
          >
            {pending ? "Disabling…" : "Disable endpoint"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/**
 * "Delete ops.example.com/hook?": the endpoint, its signing secret and delivery history go, and
 * its pending events are dropped. Typing the endpoint's name unlocks Delete endpoint.
 */
export function DeleteEndpointDialog({
  endpoint,
  open,
  onOpenChange,
  onDelete,
  defaultConfirmation = "",
  locale = "en-US",
}: DialogProps & {
  onDelete: () => ApiResult
  /** What the confirm field holds at first (tests and previews). */
  defaultConfirmation?: string
}) {
  const id = useId()
  const name = endpointName(endpoint.url)
  const [typed, setTyped] = useState(defaultConfirmation)
  const { pending, error, setError, run } = useApiAction()
  const matches = typed.trim() === name
  const pendingEvents = endpoint.pendingCount ?? 0
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        setError(null)
        if (!next) setTyped(defaultConfirmation)
        onOpenChange(next)
      }}
    >
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="[overflow-wrap:anywhere]">Delete {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes the endpoint, its signing secret and delivery history.{" "}
            {pendingEvents > 0 && (
              <>
                <b className="text-foreground font-medium tabular-nums">
                  {formatCount(pendingEvents, locale)} pending{" "}
                  {pendingEvents === 1 ? "event" : "events"}
                </b>{" "}
                will be dropped.{" "}
              </>
            )}
            You can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-confirm`} className="flex-wrap gap-1">
            Type <InlineCode>{name}</InlineCode> to confirm
          </Label>
          <div className="relative">
            <Input
              id={`${id}-confirm`}
              value={typed}
              autoComplete="off"
              spellCheck={false}
              disabled={pending}
              onChange={(event) => setTyped(event.target.value)}
              className="h-9 pr-9 font-mono"
            />
            {matches && (
              <CheckIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-emerald-700 dark:text-emerald-400" />
            )}
          </div>
        </div>
        <ErrorText error={error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={!matches || pending}
            onClick={() => {
              void run(onDelete).then((ok) => {
                if (ok) onOpenChange(false)
              })
            }}
          >
            {pending ? "Deleting…" : "Delete endpoint"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/**
 * "Enable ops.example.com/hook": when events piled up while it was off, send them (oldest first,
 * maybe out of order) or skip them and start fresh; `testFirst` adds "Send a test event first".
 */
export function EnableEndpointDialog({
  endpoint,
  open,
  onOpenChange,
  onEnable,
  testFirst = false,
  defaultChoice = { pending: "send", sendTest: false },
  locale = "en-US",
}: DialogProps & {
  onEnable: (choice: EnableChoice) => ApiResult
  testFirst?: boolean
  defaultChoice?: EnableChoice
}) {
  const id = useId()
  const [choice, setChoice] = useState<EnableChoice>(defaultChoice)
  const { pending, error, setError, run } = useApiAction()
  const waiting = endpoint.pendingCount ?? 0
  const count = formatCount(waiting, locale)
  const options = [
    {
      value: "send" as const,
      title: `Send ${count} pending ${waiting === 1 ? "event" : "events"}`,
      note: endpoint.disabledAt
        ? `Oldest from ${formatDay(endpoint.disabledAt, { locale })}. They may arrive out of order.`
        : "They may arrive out of order.",
    },
    {
      value: "skip" as const,
      title: "Skip them and start fresh",
      note: "Only new events from now on.",
    },
  ]
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        setError(null)
        if (!next) setChoice(defaultChoice)
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="[overflow-wrap:anywhere]">
            Enable {endpointName(endpoint.url)}
          </DialogTitle>
          <DialogDescription>
            {waiting > 0
              ? `${count} ${waiting === 1 ? "event" : "events"} came in while it was off.`
              : "Nothing came in while it was off. New events start flowing right away."}
          </DialogDescription>
        </DialogHeader>
        {waiting > 0 && (
          <RadioGroup
            value={choice.pending}
            onValueChange={(value) =>
              setChoice((now) => ({ ...now, pending: value === "skip" ? "skip" : "send" }))
            }
            aria-label="Pending events"
            className="grid gap-2"
          >
            {options.map((option) => (
              <Label
                key={option.value}
                htmlFor={`${id}-${option.value}`}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal",
                  choice.pending === option.value && "border-primary ring-primary ring-1",
                )}
              >
                <RadioGroupItem
                  id={`${id}-${option.value}`}
                  value={option.value}
                  className="mt-0.5"
                />
                <span className="grid gap-0.5">
                  <span className="text-sm font-medium">{option.title}</span>
                  <span className="text-muted-foreground text-[13px]">{option.note}</span>
                </span>
              </Label>
            ))}
          </RadioGroup>
        )}
        {testFirst && (
          <div className="flex items-center gap-3">
            <Checkbox
              id={`${id}-test`}
              checked={choice.sendTest}
              onCheckedChange={(checked) =>
                setChoice((now) => ({ ...now, sendTest: checked === true }))
              }
            />
            <Label htmlFor={`${id}-test`} className="font-normal">
              Send a test event first
            </Label>
          </div>
        )}
        <ErrorText error={error} />
        <DialogFooter>
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => {
              setError(null)
              onOpenChange(false)
            }}
          >
            Cancel
          </Button>
          <Button
            disabled={pending}
            onClick={() => {
              void run(() => onEnable(choice)).then((ok) => {
                if (ok) onOpenChange(false)
              })
            }}
          >
            {pending ? "Enabling…" : "Enable endpoint"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
