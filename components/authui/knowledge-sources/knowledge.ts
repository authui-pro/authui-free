/** Where a source comes from: an uploaded file, a crawled website or a synced app. */
// Copyright (c) 2026 AuthUI · shared file 6930c1be · MIT License · https://authui.pro/license

export type SourceKind = "file" | "website" | "app"

/** Where a source is: searchable, being read, or failed (with `error`). */
export type SourceStatus = "indexed" | "indexing" | "syncing" | "crawling" | "failed"

/** One knowledge source in the list. */
export interface KnowledgeSource {
  id: string
  kind: SourceKind
  /** File name, site host (`help.example.com`) or app name. */
  name: string
  /** The muted line under the name: "2.4 MB · added Nov 20, 2026", "Crawl · 128 pages". */
  detail: string
  status: SourceStatus
  /** 0–100 while indexing, syncing or crawling. */
  progress?: number
  /** Why it failed (shown in red instead of `detail`). */
  error?: string
  /** Bytes it takes from the quota (failed sources take none). */
  size?: number
  /** An app's letter tile ("W"). */
  tile?: string
}

/** An app the workspace can sync (a drive, a wiki…). */
export interface SyncedApp {
  id: string
  name: string
  /** One or two letters for its tile ("D", "CR"). */
  tile: string
  /** "“Growth team” folder · synced 12 min ago"; leave out while not connected. */
  detail?: string
  status: "connected" | "syncing" | "disconnected"
}

/** A file picked for upload; `progress` (0–100) while it is still uploading. */
export interface PendingFile {
  id: string
  name: string
  /** Bytes. */
  size: number
  progress?: number
  /** The picked file (absent for files you list yourself). */
  file?: File
}

/** A website to crawl: the start URL and the page limit. `sourceId` when editing one. */
export interface WebsiteCrawl {
  url: string
  pageLimit: number
  sourceId?: string
}

/** The plan's storage: bytes and sources allowed. */
export interface KnowledgeQuota {
  /** Bytes allowed (100 MB = 100_000_000). */
  limit: number
  /** Sources allowed. */
  maxSources: number
  /** "Pro". */
  plan: string
}

/** The file types the dropzone takes (the `accept` of the file input and the popover's list). */
export const FILE_TYPES = ["PDF", "DOCX", "MD", "TXT", "CSV", "HTML"] as const

export const FILE_ACCEPT = ".pdf,.docx,.md,.txt,.csv,.html"

/** Bytes as people read them: 48 KB, 1.25 MB, 15.4 MB (1 MB = 1,000,000 bytes). */
export function formatSize(bytes: number): string {
  if (bytes <= 0) return "0 MB"
  if (bytes < 1_000_000) return `${String(Math.max(1, Math.round(bytes / 1000)))} KB`
  return `${String(Number((bytes / 1_000_000).toPrecision(3)))} MB`
}

/** Bytes the list takes from the quota (failed sources take none). */
export function usedBytes(sources: readonly KnowledgeSource[]): number {
  return sources.reduce((sum, s) => sum + (s.status === "failed" ? 0 : (s.size ?? 0)), 0)
}

/** "docs.example.com" from "https://docs.example.com/start". */
export function hostOf(url: string): string {
  try {
    return new URL(/^https?:\/\//.test(url) ? url : `https://${url}`).host
  } catch {
    return url
  }
}

/** Picked files as pending uploads. */
export function pendingFiles(files: FileList | readonly File[]): PendingFile[] {
  return Array.from(files).map((file, index) => ({
    id: `${file.name}-${String(file.size)}-${String(Date.now() + index)}`,
    name: file.name,
    size: file.size,
    file,
  }))
}
