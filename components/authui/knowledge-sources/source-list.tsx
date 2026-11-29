"use client"

import { useState, type ReactNode } from "react"
import { toast } from "sonner"

import { EllipsisIcon, FileUpIcon, RotateCwIcon, DownloadIcon, RefreshCwIcon, PencilIcon, Trash2Icon } from "lucide-react"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { isAiError } from "../ai-kit/ai-error"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { SourceRemoveIsoArt } from "../illustrations/source-remove-iso-art"
import {
  formatSize,
  hostOf,
  usedBytes,
  type KnowledgeQuota,
  type KnowledgeSource,
  type PendingFile,
  type SyncedApp,
  type WebsiteCrawl,
} from "./knowledge"
import {
  AddFilesForm,
  ConnectAppPanel,
  CrawlForm,
  CrawlHeader,
  Dropzone,
  FileRows,
  QuotaNote,
  SourceStatusBadge,
  SourceTile,
  useControllable,
} from "./knowledge-parts"

// Copyright (c) 2026 AuthUI · shared file 68c68d12 · MIT License · https://authui.pro/license

/**
 * What the block shows: the list, or a dialog over it (add files, add or edit a website, connect
 * an app, replace a failed file, remove a source), or the "connected" success view.
 */
export type KnowledgeView =
  | { name: "list" }
  | { name: "upload"; files: PendingFile[] }
  | { name: "website"; url?: string; sourceId?: string }
  | { name: "connect"; appId: string }
  | { name: "connected"; appId: string; pages?: number }
  | { name: "replace"; sourceId: string; file?: PendingFile }
  | { name: "remove"; sourceId: string }

/** The props the knowledge list blocks share (the data, the view, your backend's actions). */
export interface KnowledgeListProps {
  /** The sources (controlled); leave out to let the block keep them from `defaultSources`. */
  sources?: KnowledgeSource[]
  defaultSources?: KnowledgeSource[]
  onSourcesChange?: (sources: KnowledgeSource[]) => void
  /** What the block shows (controlled); leave out to let the block keep it. */
  view?: KnowledgeView
  defaultView?: KnowledgeView
  onViewChange?: (view: KnowledgeView) => void
  /** The plan's storage; default 100 MB and 25 sources on Pro. */
  quota?: KnowledgeQuota
  /**
   * Uploads and indexes the picked files. Resolve with the new sources (else the block lists
   * them as "Indexing…"); return an `AiError` (or throw) to keep the dialog open.
   */
  onAddFiles: (files: PendingFile[]) => AiResult<KnowledgeSource[] | void>
  /** Starts (or, with `sourceId`, changes) a website crawl. Resolve with the source if you like. */
  onCrawl: (crawl: WebsiteCrawl) => AiResult<KnowledgeSource | void>
  /** Connects an app (your OAuth flow). Resolve with the pages shared. */
  onConnect: (app: SyncedApp) => AiResult<{ pages: number } | void>
  /** Removes a source. */
  onRemove: (source: KnowledgeSource) => AiResult
  /** Puts a removed source back (the toast's Undo). Without it, no Undo. */
  onRestore?: (source: KnowledgeSource) => AiResult
  /** Re-indexes a file. Without it, no Re-index item. */
  onReindex?: (source: KnowledgeSource) => AiResult
  /** Re-crawls a website now. Without it, no Sync now item. */
  onSync?: (source: KnowledgeSource) => AiResult
  /** Downloads a file (your URL). Without it, no Download item. */
  onDownload?: (source: KnowledgeSource) => void
  /** Uploads a new copy of a failed file. Without it, no Replace file… */
  onReplaceFile?: (source: KnowledgeSource, file: PendingFile) => AiResult<KnowledgeSource | void>
  /** Opens your app's page picker. Without it, no Choose more pages. */
  onChoosePages?: (app: SyncedApp) => void
  /** Your product's name ("Read the pages you share with Example App"). */
  appName?: string
  /** The workspace's name ("Sources stay in Example Inc."). */
  workspaceName?: string
  /** Your assistant's name; default "Assistant". */
  assistantName?: string
  className?: string
}

export const DEFAULT_QUOTA: KnowledgeQuota = { limit: 100_000_000, maxSources: 25, plan: "Pro" }

const LIST: KnowledgeView = { name: "list" }

/**
 * The state and actions of a knowledge list: sources, the view, and what each button does.
 * `onConnected` is the variant's own step after an app is connected (Done); a source it returns
 * joins the list.
 */
export function useKnowledgeList(
  props: KnowledgeListProps,
  apps: readonly SyncedApp[],
  onConnected: (app: SyncedApp, pages: number | undefined) => KnowledgeSource | void,
) {
  const [sources, setSources] = useControllable(
    props.sources,
    props.defaultSources ?? [],
    props.onSourcesChange,
  )
  const [view, setView] = useControllable(props.view, props.defaultView ?? LIST, props.onViewChange)
  const rowAction = useAiAction()
  const quota = props.quota ?? DEFAULT_QUOTA
  const used = usedBytes(sources)
  const find = (id: string) => sources.find((s) => s.id === id)
  const update = (id: string, patch: Partial<KnowledgeSource>) =>
    setSources(sources.map((s) => (s.id === id ? { ...s, ...patch } : s)))

  function filesAdded(files: PendingFile[], added: KnowledgeSource[] | undefined) {
    const rows =
      added ??
      files.map((file): KnowledgeSource => ({
        id: file.id,
        kind: "file",
        name: file.name,
        detail: `${formatSize(file.size)} · added just now`,
        status: "indexing",
        size: file.size,
      }))
    setSources([...rows, ...sources])
    setView(LIST)
  }

  function crawlStarted(crawl: WebsiteCrawl, source: KnowledgeSource | undefined) {
    if (crawl.sourceId !== undefined) {
      update(crawl.sourceId, source ?? { name: hostOf(crawl.url), status: "crawling", progress: 0 })
    } else {
      const row: KnowledgeSource = source ?? {
        id: `site-${hostOf(crawl.url)}`,
        kind: "website",
        name: hostOf(crawl.url),
        detail: "Crawling · 0 pages so far",
        status: "crawling",
        progress: 0,
        size: 0,
      }
      setSources([row, ...sources])
    }
    setView(LIST)
  }

  function fileReplaced(id: string, file: PendingFile, source: KnowledgeSource | undefined) {
    update(
      id,
      source ?? {
        name: file.name,
        detail: `${formatSize(file.size)} · added just now`,
        status: "indexing",
        progress: 0,
        size: file.size,
        error: undefined,
      },
    )
    setView(LIST)
  }

  async function remove(source: KnowledgeSource) {
    const index = sources.indexOf(source)
    const left = sources.filter((s) => s.id !== source.id)
    if (!(await rowAction.run(() => props.onRemove(source)))) return
    setSources(left)
    setView(LIST)
    const onRestore = props.onRestore
    toast(`${source.name} removed`, {
      description: `${formatSize(usedBytes(left))} of ${formatSize(quota.limit)} used`,
      ...(onRestore && {
        action: {
          label: "Undo",
          onClick: () => {
            void rowAction
              .run(() => onRestore(source))
              .then((ok) => {
                if (ok) setSources([...left.slice(0, index), source, ...left.slice(index)])
              })
          },
        },
      }),
    })
  }

  async function reindex(source: KnowledgeSource) {
    const onReindex = props.onReindex
    if (!onReindex || !(await rowAction.run(() => onReindex(source)))) return
    update(source.id, { status: "indexing", progress: 0 })
    toast(`Re-indexing ${source.name}`)
  }

  async function sync(source: KnowledgeSource) {
    const onSync = props.onSync
    if (!onSync || !(await rowAction.run(() => onSync(source)))) return
    update(source.id, { status: "syncing", progress: 0 })
    toast(`Sync restarted for ${source.name}`)
  }

  const app = (id: string) => apps.find((a) => a.id === id)

  function connectedDone(connected: SyncedApp, pages: number | undefined) {
    const row = onConnected(connected, pages)
    if (row) setSources([row, ...sources])
    setView(LIST)
  }

  return {
    sources,
    setSources,
    view,
    setView,
    quota,
    used,
    find,
    app,
    rowAction,
    filesAdded,
    crawlStarted,
    fileReplaced,
    remove,
    reindex,
    sync,
    connectedDone,
  }
}

export type KnowledgeList = ReturnType<typeof useKnowledgeList>

/** The ⋯ menu of a source: per kind (file, website, failed file, app). */
function SourceMenu({
  source,
  list,
  props,
}: {
  source: KnowledgeSource
  list: KnowledgeList
  props: KnowledgeListProps
}) {
  const failed = source.status === "failed"
  const onDownload = props.onDownload
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`${source.name} menu`}
          disabled={list.rowAction.pending}
        >
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        {failed && props.onReplaceFile && (
          <DropdownMenuItem onSelect={() => list.setView({ name: "replace", sourceId: source.id })}>
            <FileUpIcon />
            Replace file…
          </DropdownMenuItem>
        )}
        {!failed && source.kind === "file" && props.onReindex && (
          <DropdownMenuItem onSelect={() => void list.reindex(source)}>
            <RotateCwIcon />
            Re-index
          </DropdownMenuItem>
        )}
        {!failed && source.kind === "file" && onDownload && (
          <DropdownMenuItem onSelect={() => onDownload(source)}>
            <DownloadIcon />
            Download
          </DropdownMenuItem>
        )}
        {source.kind === "website" && props.onSync && (
          <DropdownMenuItem onSelect={() => void list.sync(source)}>
            <RefreshCwIcon />
            Sync now
          </DropdownMenuItem>
        )}
        {source.kind === "website" && (
          <DropdownMenuItem
            onSelect={() =>
              list.setView({
                name: "website",
                url: `https://${source.name}`,
                sourceId: source.id,
              })
            }
          >
            <PencilIcon />
            Edit crawl…
          </DropdownMenuItem>
        )}
        {source.kind !== "app" && <DropdownMenuSeparator />}
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => list.setView({ name: "remove", sourceId: source.id })}
        >
          <Trash2Icon />
          Remove…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** One source: tile, name and detail (or the error), Replace file… when failed, status, menu. */
export function SourceRow({
  source,
  list,
  props,
  menu,
}: {
  source: KnowledgeSource
  list: KnowledgeList
  props: KnowledgeListProps
  /** Whether the ⋯ menu shows (the `rowMenu` switch). */
  menu: boolean
}) {
  const failed = source.status === "failed"
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <SourceTile kind={source.kind} tile={source.tile} />
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span
          className={cn("truncate text-sm font-medium", source.kind === "website" && "font-mono")}
        >
          {source.name}
        </span>
        <span
          className={cn(
            "truncate text-[13px]",
            failed ? "text-red-700 dark:text-red-400" : "text-muted-foreground",
          )}
        >
          {failed ? (source.error ?? "Couldn't index this file.") : source.detail}
        </span>
      </span>
      {failed && props.onReplaceFile && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="hidden sm:inline-flex"
          onClick={() => list.setView({ name: "replace", sourceId: source.id })}
        >
          Replace file…
        </Button>
      )}
      <SourceStatusBadge status={source.status} progress={source.progress} />
      {menu && <SourceMenu source={source} list={list} props={props} />}
    </li>
  )
}

/** The bordered list of sources, with the row actions' error under it. */
export function SourceList({
  sources,
  list,
  props,
  menu,
  empty,
}: {
  sources: readonly KnowledgeSource[]
  list: KnowledgeList
  props: KnowledgeListProps
  menu: boolean
  empty?: ReactNode
}) {
  return (
    <>
      {sources.length > 0 ? (
        <ul className="m-0 list-none divide-y rounded-xl border p-0">
          {sources.map((source) => (
            <SourceRow key={source.id} source={source} list={list} props={props} menu={menu} />
          ))}
        </ul>
      ) : (
        empty
      )}
      <ErrorText error={list.rowAction.error} />
    </>
  )
}

/** The Replace file dialog's body: pick the new copy, see what it adds, Replace file. */
function ReplaceFileBody({
  source,
  file,
  list,
  props,
  showQuota,
}: {
  source: KnowledgeSource
  file?: PendingFile
  list: KnowledgeList
  props: KnowledgeListProps
  showQuota: boolean
}) {
  const replace = useAiAction()
  const onReplaceFile = props.onReplaceFile

  async function submit() {
    if (!file || !onReplaceFile) return
    let replaced: KnowledgeSource | undefined
    const ok = await replace.run(async () => {
      const result = await onReplaceFile(source, file)
      if (isAiError(result)) return result
      replaced = result ?? undefined
    })
    if (ok) list.fileReplaced(source.id, file, replaced)
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Replace {source.name}</DialogTitle>
        <DialogDescription>
          Upload a copy without a password. {props.assistantName ?? "Assistant"} indexes it in place
          of the failed file.
        </DialogDescription>
      </DialogHeader>
      {file ? (
        <FileRows
          files={[file]}
          onRemove={() => list.setView({ name: "replace", sourceId: source.id })}
        />
      ) : (
        <Dropzone
          title="Drop the new copy here"
          hint="Up to 20 MB"
          browseLabel="Browse"
          onFiles={(files) =>
            list.setView({ name: "replace", sourceId: source.id, file: files[0] })
          }
        />
      )}
      {showQuota && file && (
        <QuotaNote adds={file.size} used={list.used} limit={list.quota.limit} />
      )}
      <ErrorText error={replace.error} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => list.setView(LIST)}>
          Cancel
        </Button>
        <Button type="button" disabled={!file || replace.pending} onClick={() => void submit()}>
          Replace file
        </Button>
      </DialogFooter>
    </>
  )
}

/**
 * Every dialog of a knowledge list, opened by `list.view`: Add files, Add a website / Edit crawl,
 * Connect, Replace file, Remove source. `showQuota` adds the quota notes (the `quota` switch).
 */
export function KnowledgeDialogs({
  list,
  props,
  showQuota,
  description,
}: {
  list: KnowledgeList
  props: KnowledgeListProps
  showQuota: boolean
  /** The Add files dialog's line under its title (the `description` switch). */
  description: boolean
}) {
  const { view, setView } = list
  const close = () => setView(LIST)
  const dialog =
    view.name === "upload" ||
    view.name === "website" ||
    view.name === "connect" ||
    view.name === "replace"
  const connecting = view.name === "connect" ? list.app(view.appId) : undefined
  const replacing = view.name === "replace" ? list.find(view.sourceId) : undefined
  const removing = view.name === "remove" ? list.find(view.sourceId) : undefined
  const [removed, setRemoved] = useState<KnowledgeSource | undefined>(undefined)
  const shown = removing ?? removed
  return (
    <>
      <Dialog
        open={dialog}
        onOpenChange={(open) => {
          if (!open) close()
        }}
      >
        <DialogContent className="max-h-[calc(100svh-2rem)] gap-4 overflow-y-auto sm:max-w-md">
          {view.name === "upload" && (
            <>
              <DialogHeader>
                <DialogTitle>Add knowledge</DialogTitle>
                {description ? (
                  <DialogDescription>
                    {props.assistantName ?? "Assistant"} can search these after they finish
                    indexing.
                  </DialogDescription>
                ) : (
                  <DialogDescription className="sr-only">Files to add</DialogDescription>
                )}
              </DialogHeader>
              <AddFilesForm
                files={view.files}
                onFilesChange={(files) => setView({ name: "upload", files })}
                onSubmit={props.onAddFiles}
                onDone={list.filesAdded}
                onCancel={close}
                {...(showQuota && { used: list.used, limit: list.quota.limit })}
              />
            </>
          )}
          {view.name === "website" && (
            <>
              <CrawlHeader editing={view.sourceId !== undefined} url={view.url} />
              <CrawlForm
                key={view.sourceId ?? "new"}
                defaultUrl={view.url}
                sourceId={view.sourceId}
                limit={showQuota ? list.quota.limit : undefined}
                onSubmit={props.onCrawl}
                onDone={list.crawlStarted}
                onCancel={close}
                submitLabel={view.sourceId !== undefined ? "Save and re-crawl" : "Start crawl"}
              />
            </>
          )}
          {connecting && (
            <ConnectAppPanel
              app={connecting}
              appName={props.appName}
              assistantName={props.assistantName}
              onSubmit={props.onConnect}
              onDone={(app, pages) => setView({ name: "connected", appId: app.id, pages })}
              onCancel={close}
            />
          )}
          {replacing && view.name === "replace" && (
            <ReplaceFileBody
              source={replacing}
              file={view.file}
              list={list}
              props={props}
              showQuota={showQuota}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={removing !== undefined}
        onOpenChange={(open) => {
          if (open) return
          setRemoved(undefined)
          close()
        }}
      >
        <AlertDialogContent className="sm:max-w-md">
          {shown && (
            <>
              <SourceRemoveIsoArt className="mx-auto" />
              <AlertDialogHeader>
                <AlertDialogTitle>Remove {shown.name}?</AlertDialogTitle>
                <AlertDialogDescription>
                  {props.assistantName ?? "Assistant"} stops citing it right away. Past answers keep
                  their text, but the source link stops working.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <ErrorText error={list.rowAction.error} />
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={list.rowAction.pending}
                  onClick={() => {
                    setRemoved(shown)
                    void list.remove(shown)
                  }}
                >
                  Remove source
                </Button>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

/** "4 sources" / "1 source". */
export const sourceCount = (count: number) =>
  `${String(count)} ${count === 1 ? "source" : "sources"}`
