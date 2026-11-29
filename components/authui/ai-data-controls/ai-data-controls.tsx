"use client"

import { useId, useState, type ReactNode } from "react"

import { LockIcon, DownloadIcon, Trash2Icon, ExternalLinkIcon } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { ChatsDeleteGlassArt } from "../illustrations/chats-delete-glass-art"
import { PrivateChatLockGlassArt } from "../illustrations/private-chat-lock-glass-art"
import { conversations, type ChatCounts } from "./data-controls"
import { lockedLine } from "./data-controls"
import { RETENTION_CHOICES, labelOf, limitLine, workspaceOf } from "./data-controls"
import type { ExportSelection } from "./data-controls"
import type { WorkspacePolicy } from "./data-controls"
import { showDataToast } from "./data-toast"
import { DeleteAllChatsDialog } from "./delete-all-chats-dialog"

// Copyright (c) 2026 AuthUI · ai-data-controls 1.0.0 · MIT License · https://authui.pro/license

export { DataControlsToaster, showDataToast } from "./data-toast"

/** The window open over the card: none, "Keep chats for N days?", Export, Delete all chats. */
export type DataControlsDialog = "none" | "retention" | "export" | "delete-all"

export interface AiDataControlsProps extends WorkspacePolicy {
  /** Whether the person's chats help improve models (ignored while `trainingLocked`). */
  defaultTraining?: boolean
  /** The workspace turned training off: the switch shows off and disabled. */
  trainingLocked?: boolean
  /** Saves the training choice. Return an `AiError` (or throw) to keep the old value. */
  onTrainingChange?: (on: boolean) => AiResult
  /** How long chat history is kept, in days. */
  defaultRetentionDays?: number
  /** The workspace's limit, in days: longer choices show as over the limit. */
  retentionLimitDays?: number
  /** The date of the oldest chat ("Nov 19"), for the confirm of a shorter history. */
  oldestChat?: string
  /** Saves the retention. A shorter one is confirmed first. */
  onRetentionChange: (days: number) => AiResult
  /** Whether new chats start as temporary. */
  defaultTemporary?: boolean
  onTemporaryChange: (on: boolean) => AiResult
  /** The person's chats now (after Delete all, the card shows none). */
  defaultChats?: ChatCounts
  /** Where the export link goes. */
  email?: string
  /** Facts in the assistant's memory, for the export dialog. */
  memoryCount?: number
  /** Starts an export (emailed when ready). */
  onExport: (selection: ExportSelection) => AiResult
  /** Deletes every chat. */
  onDeleteAll: () => AiResult
  /** Your page on how AI data is handled. */
  policyUrl?: string
  /** Your product's name: "How Example App handles AI data". */
  appName?: string
  /** Your assistant's name: "Choose what Assistant keeps…". */
  assistantName?: string
  /** The window open over the card (controlled); leave out to let the card keep it. */
  dialog?: DataControlsDialog
  defaultDialog?: DataControlsDialog
  onDialogChange?: (dialog: DataControlsDialog) => void
  className?: string
}

/** A value that is controlled when its prop is given, else kept here. */
function useControllable<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [own, setOwn] = useState(initial)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}

/** One setting: title and explanation on the left, its control on the right (below on phones). */
function Row({
  id,
  title,
  children,
  control,
  disabled,
}: {
  id: string
  title: string
  children: ReactNode
  control: ReactNode
  disabled?: boolean
}) {
  return (
    <div className="flex flex-col items-start gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className={cn("grid min-w-0 gap-1", disabled && "opacity-70")}>
        <p id={id} className="m-0 text-sm font-medium">
          {title}
        </p>
        <p className="text-muted-foreground m-0 text-[13px]">{children}</p>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  )
}

/**
 * AI data controls as a settings card, with a glass picture in the header
 * , model training (locked when the workspace turns it off)
 * , how long chat history is kept (a shorter history is confirmed first)
 * , temporary chats by default
 * , an export dialog
 * , Delete all chats with a confirmation
 * . The card keeps what it shows; your callbacks save it. Built on shadcn/ui `Card`.
 */
export function AiDataControls({
  workspaceName,
  adminName,
  defaultTraining = false,
  trainingLocked = false,
  onTrainingChange,
  defaultRetentionDays = 90,
  retentionLimitDays,
  oldestChat,
  onRetentionChange,
  defaultTemporary = false,
  onTemporaryChange,
  defaultChats = { count: 0, pinned: 0 },
  email,
  memoryCount,
  onExport,
  onDeleteAll,
  policyUrl = "#",
  appName,
  assistantName = "Assistant",
  dialog: dialogProp,
  defaultDialog = "none",
  onDialogChange,
  className,
}: AiDataControlsProps) {
  const id = useId()
  const [dialog, setDialog] = useControllable(dialogProp, defaultDialog, onDialogChange)
  const save = useAiAction()
  const policy: WorkspacePolicy = { workspaceName, adminName }
  const [training, setTraining] = useState(defaultTraining)
  const [retention, setRetention] = useState(defaultRetentionDays)
  const shorter = RETENTION_CHOICES.filter((choice) => choice.days < retention)
  const [pendingDays, setPendingDays] = useState(shorter.at(-1)?.days ?? retention)
  const allowed = RETENTION_CHOICES.filter(
    (choice) => retentionLimitDays === undefined || choice.days <= retentionLimitDays,
  )
  const over = RETENTION_CHOICES.filter((choice) => !allowed.includes(choice))
  const confirmRetention = useAiAction()
  const [temporary, setTemporary] = useState(defaultTemporary)
  const [chats, setChats] = useState(defaultChats)
  const [selection, setSelection] = useState<ExportSelection>({
    chats: true,
    memory: true,
    files: false,
  })
  const exporting = useAiAction()
  const to = email ?? "your email"

  async function changeTraining(on: boolean) {
    if (!onTrainingChange) return setTraining(on)
    if (await save.run(() => onTrainingChange(on))) setTraining(on)
  }

  async function applyRetention(days: number, run = save.run) {
    if (!(await run(() => onRetentionChange(days)))) return false
    setRetention(days)
    showDataToast(`Chats are kept for ${labelOf(days)}`)
    return true
  }

  function pickRetention(days: number) {
    if (days === retention) return
    if (days < retention) {
      setPendingDays(days)
      confirmRetention.setError(null)
      setDialog("retention")
      return
    }
    void applyRetention(days)
  }

  async function changeTemporary(on: boolean) {
    if (await save.run(() => onTemporaryChange(on))) setTemporary(on)
  }

  async function startExport() {
    if (!(await exporting.run(() => onExport(selection)))) return
    setDialog("none")
    showDataToast("Export started", { description: `We'll email ${to} when it's ready.` })
  }

  const exportItems: { key: keyof ExportSelection; label: string }[] = [
    { key: "chats", label: `Chats (${conversations(chats.count)})` },
    {
      key: "memory",
      label:
        memoryCount === undefined
          ? "Memory"
          : `Memory (${String(memoryCount)} ${memoryCount === 1 ? "fact" : "facts"})`,
    },
    { key: "files", label: "Uploaded files" },
  ]

  return (
    <>
      <Card className={cn("w-full max-w-[42.5rem]", className)}>
        <CardHeader className="flex flex-col-reverse gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="grid gap-1.5">
            <CardTitle className="text-lg font-semibold">AI data controls</CardTitle>
            <CardDescription>
              Choose what {assistantName} keeps and whether your chats help improve models.
            </CardDescription>
          </div>
          <PrivateChatLockGlassArt className="shrink-0 [&_svg]:h-[88px] [&_svg]:w-auto" />
        </CardHeader>
        <CardContent className="grid gap-2">
          <p className="text-muted-foreground m-0 flex items-center gap-1.5 text-[13px] [&_svg]:size-3.5">
            <LockIcon />
            Only owners and admins can change this.
          </p>
          <div className="divide-y">
            <Row
              id={`${id}-training`}
              title="Improve models with my chats"
              disabled={trainingLocked}
              control={
                <Switch
                  aria-labelledby={`${id}-training`}
                  checked={trainingLocked ? false : training}
                  disabled={trainingLocked || save.pending}
                  onCheckedChange={(on) => void changeTraining(on)}
                />
              }
            >
              {trainingLocked
                ? lockedLine(policy)
                : "Chats you send may be used to improve models. Temporary chats never are."}
            </Row>
            <Row
              id={`${id}-retention`}
              title="Keep chat history"
              control={
                <Select
                  value={String(retention)}
                  disabled={save.pending}
                  onValueChange={(value) => pickRetention(Number(value))}
                >
                  <SelectTrigger aria-labelledby={`${id}-retention`} className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    <SelectGroup>
                      <SelectLabel>Keep chat history</SelectLabel>
                      {allowed.map((choice) => (
                        <SelectItem key={choice.days} value={String(choice.days)}>
                          {choice.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                    {over.length > 0 && (
                      <>
                        <SelectSeparator />
                        <SelectGroup>
                          <SelectLabel>
                            {over.map((choice) => choice.label).join(", ")}{" "}
                            {over.length === 1 ? "is" : "are"} over the {workspaceOf(policy)} limit
                          </SelectLabel>
                        </SelectGroup>
                      </>
                    )}
                  </SelectContent>
                </Select>
              }
            >
              {retentionLimitDays === undefined
                ? "Older chats are deleted. Pinned chats too."
                : `${limitLine(policy, retentionLimitDays)}. Pinned chats too.`}
            </Row>
            <Row
              id={`${id}-temporary`}
              title="Start new chats as temporary"
              control={
                <Switch
                  aria-labelledby={`${id}-temporary`}
                  checked={temporary}
                  disabled={save.pending}
                  onCheckedChange={(on) => void changeTemporary(on)}
                />
              }
            >
              Not saved to history or memory, not used for training. Kept up to 30 days for abuse
              checks, then deleted.
            </Row>
            <Row
              id={`${id}-export`}
              title="Export your data"
              control={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-describedby={`${id}-export`}
                  onClick={() => {
                    exporting.setError(null)
                    setDialog("export")
                  }}
                >
                  <DownloadIcon />
                  Export
                </Button>
              }
            >
              A .zip of chats and memory, emailed to {to}.
            </Row>
            <Row
              id={`${id}-delete`}
              title="Delete all chats"
              control={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:text-destructive border-destructive/40"
                  aria-describedby={`${id}-delete`}
                  disabled={chats.count === 0}
                  onClick={() => setDialog("delete-all")}
                >
                  <Trash2Icon />
                  Delete all…
                </Button>
              }
            >
              {chats.count === 0
                ? "No chats. History is empty."
                : `${conversations(chats.count)}${chats.pinned > 0 ? `, including ${String(chats.pinned)} pinned` : ""}. You'll be asked to confirm.`}
            </Row>
          </div>
          <ErrorText error={save.error} />
        </CardContent>
        <CardFooter className="bg-transparent">
          <a
            href={policyUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[13px] font-medium underline underline-offset-4 [&_svg]:size-3.5"
          >
            How {appName ?? "we handle"} {appName ? "handles " : ""}AI data
            <ExternalLinkIcon />
          </a>
        </CardFooter>
      </Card>

      <AlertDialog
        open={dialog === "retention"}
        onOpenChange={(open) => {
          if (!open && !confirmRetention.pending) setDialog("none")
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Keep chats for {labelOf(pendingDays)}?</AlertDialogTitle>
            <AlertDialogDescription>
              From now on, chats older than {labelOf(pendingDays)} are deleted.
              {oldestChat && ` Nothing is deleted today: your oldest chat is from ${oldestChat}.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ErrorText error={confirmRetention.error} />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={confirmRetention.pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={confirmRetention.pending}
              onClick={(event) => {
                event.preventDefault()
                void applyRetention(pendingDays, confirmRetention.run).then((done) => {
                  if (done) setDialog("none")
                })
              }}
            >
              Keep {labelOf(pendingDays)}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={dialog === "export"}
        onOpenChange={(open) => {
          if (!open && !exporting.pending) setDialog("none")
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Export your data</DialogTitle>
            <DialogDescription>
              We&apos;ll email a download link to {to}. The link works for 7 days.
            </DialogDescription>
          </DialogHeader>
          <fieldset className="m-0 grid gap-3 border-0 p-0">
            <legend className="sr-only">What to export</legend>
            {exportItems.map((item) => (
              <div key={item.key} className="flex items-center gap-2">
                <Checkbox
                  id={`${id}-export-${item.key}`}
                  checked={selection[item.key]}
                  onCheckedChange={(checked) =>
                    setSelection((current) => ({ ...current, [item.key]: checked === true }))
                  }
                />
                <Label htmlFor={`${id}-export-${item.key}`} className="font-normal">
                  {item.label}
                </Label>
              </div>
            ))}
          </fieldset>
          <ErrorText error={exporting.error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialog("none")}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={
                exporting.pending || !(selection.chats || selection.memory || selection.files)
              }
              onClick={() => void startExport()}
            >
              Export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteAllChatsDialog
        open={dialog === "delete-all"}
        onOpenChange={(open) => {
          if (!open) setDialog("none")
        }}
        chats={chats}
        picture={<ChatsDeleteGlassArt />}
        onDelete={onDeleteAll}
        onDeleted={() => {
          setChats({ count: 0, pinned: 0 })
          setDialog("none")
        }}
      />
    </>
  )
}
