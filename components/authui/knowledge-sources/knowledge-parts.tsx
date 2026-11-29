"use client"

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react"

import { GlobeIcon, FileTextIcon, UploadIcon, XIcon, InfoIcon, CheckIcon, LockIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Progress } from "@/components/ui/progress"
import { Toaster } from "@/components/ui/sonner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { AssistantAvatar } from "../ai-kit/assistant-avatar"
import { isAiError } from "../ai-kit/ai-error"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import {
  FILE_ACCEPT,
  formatSize,
  hostOf,
  pendingFiles,
  type KnowledgeQuota,
  type KnowledgeSource,
  type PendingFile,
  type SourceStatus,
  type SyncedApp,
  type WebsiteCrawl,
} from "./knowledge"

// Copyright (c) 2026 AuthUI · shared file 5968a1e2 · MIT License · https://authui.pro/license

/** A value that is controlled when its prop is given, else kept here. */
export function useControllable<T>(
  value: T | undefined,
  initial: T,
  onChange?: (value: T) => void,
) {
  const [own, setOwn] = useState(initial)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}

/**
 * shadcn/ui's sonner `Toaster`, for the block's toasts (sync started, source removed with Undo):
 * mount it once in your layout (or your own `<Toaster />` if you already have one; one per app).
 */
export function KnowledgeToaster(props: ComponentProps<typeof Toaster>) {
  return <Toaster {...props} />
}

/** The muted 13px line used under rows and in notes. */
export const MUTED = "text-muted-foreground m-0 text-[13px]"

/** A 32px tile: a file glyph, a globe for websites, an app's letters. */
export function SourceTile({
  kind,
  tile,
  className,
}: {
  kind: KnowledgeSource["kind"]
  tile?: string
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-muted text-foreground grid size-8 shrink-0 place-items-center rounded-lg border text-[13px] font-semibold [&_svg]:size-4",
        kind === "file" && "text-muted-foreground",
        className,
      )}
    >
      {kind === "app" ? (
        tile
      ) : kind === "website" ? (
        <GlobeIcon />
      ) : (
        <FileTextIcon />
      )}
    </span>
  )
}

/** An 8px meter (shadcn/ui `Progress`). */
export function Meter({ value, className }: { value: number; className?: string }) {
  return <Progress value={value} className={cn("h-2", className)} />
}

const STATUS: Record<SourceStatus, { label: string; dot: string }> = {
  indexed: { label: "Indexed", dot: "bg-emerald-500" },
  indexing: { label: "Indexing…", dot: "bg-blue-500" },
  syncing: { label: "Syncing", dot: "bg-blue-500" },
  crawling: { label: "Crawling", dot: "bg-blue-500" },
  failed: { label: "Failed", dot: "bg-red-500" },
}

/** A source's status: a badge with a dot, and a meter under it while it is in progress. */
export function SourceStatusBadge({
  status,
  progress,
  meter = true,
}: {
  status: SourceStatus
  progress?: number
  meter?: boolean
}) {
  const { label, dot } = STATUS[status]
  const busy = status !== "indexed" && status !== "failed"
  return (
    <span className="grid justify-items-end gap-1.5">
      <Badge
        variant="outline"
        className={cn(
          "gap-1.5 font-medium",
          status === "failed" &&
            "border-red-700/30 text-red-700 dark:border-red-400/30 dark:text-red-400",
        )}
      >
        <span aria-hidden="true" className={cn("size-1.5 rounded-full", dot)} />
        {label}
        {status === "syncing" && progress !== undefined && ` · ${String(progress)}%`}
      </Badge>
      {busy && meter && <Meter value={Math.max(progress ?? 0, 4)} className="w-24 sm:w-32" />}
    </span>
  )
}

/** "14.1 MB of 100 MB used" with "4 of 25 sources · Pro" (or `aside`) and a meter. */
export function QuotaMeter({
  used,
  count,
  quota,
  aside,
}: {
  used: number
  count: number
  quota: KnowledgeQuota
  aside?: ReactNode
}) {
  return (
    <div className="grid gap-2">
      <div className="text-muted-foreground flex flex-wrap justify-between gap-x-4 gap-y-1 text-[13px]">
        <span>
          <strong className="text-foreground font-medium">{formatSize(used)}</strong> of{" "}
          {formatSize(quota.limit)} used
        </span>
        <span>
          {aside ?? `${String(count)} of ${String(quota.maxSources)} sources · ${quota.plan}`}
        </span>
      </div>
      <Meter value={Math.min(100, (used / quota.limit) * 100)} />
    </div>
  )
}

/**
 * A drop area for files with a Browse button (a hidden file input). `big` is the empty state's
 * centred version with a primary button.
 */
export function Dropzone({
  onFiles,
  title,
  hint,
  browseLabel = "Browse files",
  big = false,
  className,
}: {
  onFiles: (files: PendingFile[]) => void
  title: string
  hint: string
  browseLabel?: string
  big?: boolean
  className?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const icon = (
    <span
      aria-hidden="true"
      className="bg-background grid size-8 shrink-0 place-items-center rounded-lg border [&_svg]:size-4"
    >
      <UploadIcon />
    </span>
  )
  return (
    <div
      className={cn(
        "bg-muted/40 flex items-center gap-3 rounded-xl border border-dashed p-4 transition-colors",
        big && "flex-col py-6 text-center",
        over && "border-primary bg-muted",
        className,
      )}
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        if (event.dataTransfer.files.length > 0) onFiles(pendingFiles(event.dataTransfer.files))
      }}
    >
      {icon}
      <span className={cn("grid min-w-0 flex-1 gap-0.5", big && "flex-none")}>
        <span className="text-sm font-medium">{title}</span>
        <span className={MUTED}>{hint}</span>
      </span>
      <Button
        type="button"
        variant={big ? "default" : "outline"}
        size={big ? "default" : "sm"}
        onClick={() => input.current?.click()}
      >
        {browseLabel}
      </Button>
      <input
        ref={input}
        type="file"
        multiple
        accept={FILE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          if (event.target.files && event.target.files.length > 0)
            onFiles(pendingFiles(event.target.files))
          event.target.value = ""
        }}
      />
    </div>
  )
}

/** Picked files: name, size, upload progress (or `status`), and × to drop one. */
export function FileRows({
  files,
  onRemove,
  status = "Ready to index",
}: {
  files: readonly PendingFile[]
  onRemove?: (file: PendingFile) => void
  status?: string
}) {
  return (
    <ul className="m-0 grid list-none gap-2 p-0">
      {files.map((file) => {
        const uploading = file.progress !== undefined && file.progress < 100
        return (
          <li key={file.id} className="flex items-center gap-3 rounded-lg border p-2.5">
            <SourceTile kind="file" />
            <span className="grid min-w-0 flex-1 gap-1">
              <span className="truncate text-sm font-medium">{file.name}</span>
              <span className="text-muted-foreground text-xs">
                {formatSize(file.size)} ·{" "}
                {uploading ? `Uploading ${String(file.progress)}% · indexes when done` : status}
              </span>
              {uploading && <Progress value={file.progress} className="h-1" />}
            </span>
            {onRemove && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove ${file.name}`}
                onClick={() => onRemove(file)}
              >
                <XIcon />
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** A bordered note with an info icon (13px). */
export function Note({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "text-muted-foreground [&_strong]:text-foreground m-0 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[13px] [&_strong]:font-medium [&>svg]:mt-0.5 [&>svg]:size-3.5 [&>svg]:shrink-0",
        className,
      )}
    >
      <InfoIcon />
      <span>{children}</span>
    </p>
  )
}

/** "Adds 1.25 MB. After upload: 15.4 MB of 100 MB." */
export function QuotaNote({ adds, used, limit }: { adds: number; used: number; limit: number }) {
  return (
    <Note>
      Adds <strong>{formatSize(adds)}</strong>. After upload:{" "}
      <strong>{formatSize(used + adds)}</strong> of {formatSize(limit)}.
    </Note>
  )
}

/**
 * The picked files with the quota after upload and Add N files. Runs `onSubmit` (your upload),
 * then `onDone`. `used` (bytes already used) shows the quota note; leave it out to hide it.
 */
export function AddFilesForm({
  files,
  onFilesChange,
  onSubmit,
  onDone,
  onCancel,
  used,
  limit = 0,
  footerStart,
}: {
  files: readonly PendingFile[]
  onFilesChange: (files: PendingFile[]) => void
  onSubmit: (files: PendingFile[]) => AiResult<KnowledgeSource[] | void>
  onDone: (files: PendingFile[], sources: KnowledgeSource[] | undefined) => void
  onCancel: () => void
  used?: number
  limit?: number
  footerStart?: ReactNode
}) {
  const add = useAiAction()
  const adds = files.reduce((sum, file) => sum + file.size, 0)

  async function submit() {
    const list = [...files]
    let added: KnowledgeSource[] | undefined
    const ok = await add.run(async () => {
      const result = await onSubmit(list)
      if (isAiError(result)) return result
      added = result ?? undefined
    })
    if (ok) onDone(list, added)
  }

  return (
    <>
      {files.length > 0 && (
        <FileRows
          files={files}
          onRemove={(file) => onFilesChange(files.filter((f) => f.id !== file.id))}
        />
      )}
      {used !== undefined && files.length > 0 && (
        <QuotaNote adds={adds} used={used} limit={limit} />
      )}
      <ErrorText error={add.error} />
      <DialogFooter className={cn(footerStart !== undefined && "sm:items-center")}>
        {footerStart !== undefined && <span className="sm:mr-auto">{footerStart}</span>}
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="button"
          disabled={add.pending || files.length === 0}
          onClick={() => void submit()}
        >
          {files.length === 1 ? "Add 1 file" : `Add ${String(files.length)} files`}
        </Button>
      </DialogFooter>
    </>
  )
}

const PAGE_LIMITS = [200, 1000] as const

/** About 60 KB a page: what a crawl may take from the quota. */
const crawlBytes = (pages: number) => pages * 60_000

/**
 * Start URL and page limit for a crawl (add, or edit with `sourceId`). Runs `onSubmit` (your
 * backend starts the crawl), then `onDone`. `limit` (quota bytes) shows the size estimate.
 */
export function CrawlForm({
  defaultUrl = "",
  defaultPageLimit = 200,
  sourceId,
  limit,
  onSubmit,
  onDone,
  onCancel,
  submitLabel = "Start crawl",
}: {
  defaultUrl?: string
  defaultPageLimit?: number
  sourceId?: string
  limit?: number
  onSubmit: (crawl: WebsiteCrawl) => AiResult<KnowledgeSource | void>
  onDone: (crawl: WebsiteCrawl, source: KnowledgeSource | undefined) => void
  onCancel: () => void
  submitLabel?: string
}) {
  const id = useId()
  const [url, setUrl] = useState(defaultUrl)
  const [pageLimit, setPageLimit] = useState(defaultPageLimit)
  const crawl = useAiAction()

  async function submit() {
    const value = url.trim()
    if (!/^(https?:\/\/)?[^\s/]+\.[^\s]+$/.test(value)) {
      crawl.setError({
        code: "validation",
        message: "Enter the site's address, like https://docs.example.com.",
        field: "url",
      })
      return
    }
    const request: WebsiteCrawl = {
      url: /^https?:\/\//.test(value) ? value : `https://${value}`,
      pageLimit,
      ...(sourceId !== undefined && { sourceId }),
    }
    let source: KnowledgeSource | undefined
    const ok = await crawl.run(async () => {
      const result = await onSubmit(request)
      if (isAiError(result)) return result
      source = result ?? undefined
    })
    if (ok) onDone(request, source)
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor={`${id}-url`}>Start URL</Label>
        <Input
          id={`${id}-url`}
          className="font-mono"
          inputMode="url"
          placeholder="https://docs.example.com"
          value={url}
          aria-invalid={crawl.error?.field === "url" || undefined}
          aria-describedby={crawl.error ? `${id}-error` : undefined}
          onChange={(event) => setUrl(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label id={`${id}-pages`}>Pages</Label>
        <ToggleGroup
          type="single"
          variant="outline"
          aria-labelledby={`${id}-pages`}
          className="w-full"
          value={String(pageLimit)}
          onValueChange={(value) => {
            if (value) setPageLimit(Number(value))
          }}
        >
          {PAGE_LIMITS.map((pages) => (
            <ToggleGroupItem key={pages} value={String(pages)} className="flex-1">
              Up to {pages.toLocaleString("en-US")}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <Note>
        {limit !== undefined && (
          <>
            Uses about <strong>{formatSize(crawlBytes(pageLimit))}</strong> of your{" "}
            {formatSize(limit)}.{" "}
          </>
        )}
        Only pages you can open without signing in.
      </Note>
      <ErrorText id={`${id}-error`} error={crawl.error} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={crawl.pending}>
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}

/** The dialog header of Add a website / Edit crawl. */
export function CrawlHeader({ editing, url }: { editing?: boolean; url?: string }) {
  return (
    <DialogHeader>
      <DialogTitle>{editing ? `Edit crawl of ${hostOf(url ?? "")}` : "Add a website"}</DialogTitle>
      <DialogDescription>
        Assistant crawls public pages on this site and keeps them in sync weekly.
      </DialogDescription>
    </DialogHeader>
  )
}

/**
 * Connect an app: what Assistant may do there, then "Continue to <app>" runs `onSubmit` (your
 * OAuth flow; resolve with the pages shared), then `onDone`.
 */
export function ConnectAppPanel({
  app,
  appName,
  assistantName = "Assistant",
  onSubmit,
  onDone,
  onCancel,
}: {
  app: SyncedApp
  appName?: string
  assistantName?: string
  onSubmit: (app: SyncedApp) => AiResult<{ pages: number } | void>
  onDone: (app: SyncedApp, pages: number | undefined) => void
  onCancel: () => void
}) {
  const connect = useAiAction()
  const check = (
    <CheckIcon />
  )

  async function submit() {
    let pages: number | undefined
    const ok = await connect.run(async () => {
      const result = await onSubmit(app)
      if (isAiError(result)) return result
      pages = result?.pages
    })
    if (ok) onDone(app, pages)
  }

  return (
    <>
      <DialogHeader>
        <span aria-hidden="true" className="mb-2 flex items-center gap-2">
          <span className="bg-muted grid size-9 place-items-center rounded-lg border text-sm font-semibold">
            {app.tile}
          </span>
          <span className="border-border w-6 border-t border-dashed" />
          <AssistantAvatar className="size-9" />
        </span>
        <DialogTitle>Connect {app.name}</DialogTitle>
        <DialogDescription>
          You&apos;ll pick the pages {assistantName} can read in {app.name}.
        </DialogDescription>
      </DialogHeader>
      <ul className="m-0 grid list-none gap-2.5 p-0 text-sm [&_svg]:size-4 [&_svg]:shrink-0">
        <li className="flex items-center gap-2.5">
          <span className="text-emerald-700 dark:text-emerald-400">{check}</span>
          Read the pages you share with {appName ?? "this workspace"}
        </li>
        <li className="flex items-center gap-2.5">
          <span className="text-emerald-700 dark:text-emerald-400">{check}</span>
          Re-sync every 6 hours
        </li>
        <li className="flex items-center gap-2.5">
          <span className="text-emerald-700 dark:text-emerald-400">{check}</span>
          Never edits or deletes anything in {app.name}
        </li>
      </ul>
      <p className={cn(MUTED, "flex items-center gap-1.5 [&_svg]:size-3.5")}>
        <LockIcon />
        Only owners and admins can change this.
      </p>
      <ErrorText error={connect.error} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" disabled={connect.pending} onClick={() => void submit()}>
          Continue to {app.name}
        </Button>
      </DialogFooter>
    </>
  )
}

/** "Wiki is connected": the picture, pages shared, Choose more pages (when given) and Done. */
export function ConnectedPanel({
  art,
  app,
  pages,
  assistantName = "Assistant",
  onChoosePages,
  onDone,
  title: Title = "h3",
}: {
  art: ReactNode
  app: SyncedApp
  pages?: number
  assistantName?: string
  onChoosePages?: (app: SyncedApp) => void
  onDone: () => void
  /** The heading element (a dialog passes its `DialogTitle`). */
  title?: "h3" | typeof DialogTitle
}) {
  return (
    <div className="grid justify-items-center gap-3 px-2 py-4 text-center">
      {art}
      <Title className="m-0 text-base font-semibold">{app.name} is connected</Title>
      <p className="text-muted-foreground m-0 max-w-sm text-sm">
        {pages !== undefined ? `${String(pages)} pages shared. ` : ""}
        {assistantName} can cite them after indexing, usually within a few minutes.
      </p>
      <div className="mt-1 flex flex-wrap justify-center gap-2">
        {onChoosePages && (
          <Button type="button" variant="outline" onClick={() => onChoosePages(app)}>
            Choose more pages
          </Button>
        )}
        <Button type="button" onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  )
}

/** A link-styled button that opens "How knowledge is used". */
export function HowUsedPopover({
  children = "How knowledge is used",
  assistantName = "Assistant",
  workspaceName,
}: {
  children?: ReactNode
  assistantName?: string
  workspaceName?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="link"
          className="text-foreground h-auto p-0 text-[13px] font-normal underline underline-offset-4"
        >
          {children}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="grid w-80 gap-2 text-sm">
        <p className="m-0 font-medium">How knowledge is used</p>
        <p className="text-muted-foreground m-0 text-[13px]">
          When you ask something, {assistantName} searches these sources first and cites the
          passages it used. Sources stay in {workspaceName ?? "your workspace"} and are only shown
          to people who can open {assistantName}.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="justify-self-end"
          onClick={() => setOpen(false)}
        >
          Got it
        </Button>
      </PopoverContent>
    </Popover>
  )
}
