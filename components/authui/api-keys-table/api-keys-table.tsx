"use client"

import { useState, type ReactNode } from "react"

import { PlusIcon, EyeIcon, PencilIcon, RefreshCwIcon, Trash2Icon, EllipsisIcon, BookOpenIcon, SearchIcon, InfoIcon } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { cn } from "@/lib/utils"

import { KeyTagEmptySceneArt } from "../illustrations/key-tag-empty-scene-art"
import { KeyOnceGlassArt } from "../illustrations/key-once-glass-art"
import { ErrorText } from "../api-kit/error-text"
import { CodeBlock } from "../api-kit/code-block"
import {
  formatDate,
  formatDay,
  formatRelative,
} from "../api-kit/format"
import {
  ApiBadge,
  EnvBadge,
  KeyPrefix,
} from "../api-kit/status-badge"
import type { ApiKey, CreatedApiKey } from "../api-kit/types"
import { useApiAction } from "../api-kit/use-api-action"
import type { ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"
import { ACCESS_LABEL } from "../api-keys-kit/scopes"
import { EnvSnippet, RevealKeyDialog } from "../api-keys-kit/reveal-once"
import { RollKeyDialog } from "../api-keys-kit/roll-key-dialog"
import { RevokeKeyDialog } from "../api-keys-kit/revoke-key-dialog"

// Copyright (c) 2026 AuthUI · api-keys-table 1.0.0 · MIT License · https://authui.pro/license

export interface ApiKeysTableProps {
  /** Every key of the account, newest first; the full key is never here. */
  keys: readonly ApiKey[]
  /** Owners and admins manage keys; members only look (default true). */
  canManage?: boolean
  title?: string
  description?: string
  /** Opens your create-key dialog (e.g. the create-api-key block). */
  onCreate?: () => void
  /** View details: opens the key's page. */
  onOpen?: (key: ApiKey) => void
  /** Renames a key; return an `ApiError` (e.g. `name_taken`) to keep the dialog open. */
  onRename?: (key: ApiKey, name: string) => ApiResult
  /**
   * Makes a new key for `key`; the old one keeps working `graceSeconds` more. Resolve with the
   * new key: it is shown once, then dropped from the block's state.
   */
  onRoll?: (key: ApiKey, graceSeconds: number) => ApiResult<CreatedApiKey>
  /** Opens the Roll dialog for this key id at first (deep links, previews). */
  defaultRollKeyId?: string
  /** Revokes a key: requests with it get 401 right away. */
  onRevoke?: (key: ApiKey) => ApiResult
  /** Read the docs, in the empty state. */
  docsHref?: string
  /** Your API's base URL for the first request in the empty state. */
  baseUrl?: string
  /** Unix seconds (default: the clock): last used and expiry count from it. */
  now?: number
  /** BCP 47 locale, default "en-US". */
  locale?: string
}

type Tab = "all" | "live" | "test"

const ICON_PLUS = (
  <PlusIcon />
)

/** Expiry warnings start this many days before. */
const WARN_DAYS = 30

const statusOf = (key: ApiKey, now: number) =>
  key.revokedAt ? "revoked" : key.expiresAt && key.expiresAt <= now ? "expired" : "active"

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/**
 * Every API key in one table: name and prefix (the full key is never shown again), mode, access,
 * when it was used and when it expires; revoked keys faded. A row menu offers View details,
 * Rename, Roll key (a new key, shown once; the old one keeps working for a while) and Revoke.
 * With no key: a first-run empty state with Create key and a first request. Members see the list
 * without actions.
 */
export function ApiKeysTable({
  keys,
  canManage = true,
  title = "API keys",
  description = "Keys let your servers call the API. Treat them like passwords.",
  baseUrl = "https://api.example.com/v1",
  ...props
}: ApiKeysTableProps) {
  const now = useNow(props.now)
  const locale = props.locale ?? "en-US"
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState<Tab>("all")
  const [renaming, setRenaming] = useState<ApiKey | null>(null)
  const [rolling, setRolling] = useState<ApiKey | null>(
    () => keys.find((key) => key.id === props.defaultRollKeyId) ?? null,
  )
  const [revealed, setRevealed] = useState<CreatedApiKey | null>(null)
  const [revoking, setRevoking] = useState<ApiKey | null>(null)
  const [dropped, setDropped] = useState<ReadonlySet<string>>(new Set())
  const kept = keys.filter((key) => !dropped.has(key.id))

  const all = kept
  const empty = all.length === 0
  const inTab = (key: ApiKey, which: Tab) => which === "all" || key.environment === which
  const q = query.trim().toLowerCase()
  const rows = all.filter((key) => {
    if (!inTab(key, tab)) return false
    if (q && !key.name.toLowerCase().includes(q) && !`${key.prefix}…${key.last4}`.includes(q))
      return false
    return true
  })

  const createButton = (primary: boolean) =>
    props.onCreate && (
      <Button
        variant={primary ? "default" : "outline"}
        size={primary ? "sm" : "default"}
        onClick={props.onCreate}
        disabled={!canManage}
      >
        {ICON_PLUS}
        Create key
      </Button>
    )

  const menuItems = (key: ApiKey) => {
    const active = statusOf(key, now) === "active" && canManage
    const items: ReactNodeList = []
    if (props.onOpen) {
      const open = props.onOpen
      items.push(
        <DropdownMenuItem key="open" onClick={() => open(key)}>
          <EyeIcon />
          View details
        </DropdownMenuItem>,
      )
    }
    if (active && props.onRename)
      items.push(
        <DropdownMenuItem key="rename" onClick={() => setRenaming(key)}>
          <PencilIcon />
          Rename
        </DropdownMenuItem>,
      )
    if (active && props.onRoll)
      items.push(
        <DropdownMenuItem key="roll" onClick={() => setRolling(key)}>
          <RefreshCwIcon />
          Roll key…
        </DropdownMenuItem>,
      )
    if (active && props.onRevoke) {
      if (items.length > 0) items.push(<DropdownMenuSeparator key="separator" />)
      items.push(
        <DropdownMenuItem key="revoke" variant="destructive" onClick={() => setRevoking(key)}>
          <Trash2Icon />
          Revoke…
        </DropdownMenuItem>,
      )
    }
    return items
  }

  const menu = (key: ApiKey) => {
    // Members get no menu on a revoked or expired key: there is nothing to look at there.
    if (!canManage && statusOf(key, now) !== "active") return null
    const items = menuItems(key)
    if (items.length === 0) return null
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${key.name}`}
          className="text-muted-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground inline-grid size-8 place-items-center rounded-md [&_svg]:size-4"
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          {items}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  const lastUsed = (key: ApiKey) =>
    key.lastUsedAt ? capitalize(formatRelative(key.lastUsedAt, { now, locale })) : "Never"

  const expires = (key: ApiKey) => {
    if (key.revokedAt)
      return <ApiBadge tone="bad">Revoked {formatDay(key.revokedAt, { locale })}</ApiBadge>
    if (!key.expiresAt) return "Never"
    if (key.expiresAt <= now)
      return <ApiBadge>Expired {formatDay(key.expiresAt, { locale })}</ApiBadge>
    const days = Math.round((key.expiresAt - now) / 86400)
    return (
      <span className="grid">
        {formatDate(key.expiresAt, { locale })}
        {days <= WARN_DAYS && (
          <small className="text-xs text-amber-700 dark:text-amber-400">
            in {days} {days === 1 ? "day" : "days"}
          </small>
        )}
      </span>
    )
  }

  const count = (which: Tab) => all.filter((key) => inTab(key, which)).length

  let body: ReactNode
  if (empty)
    body = (
      <div className="mx-6 mb-6 grid justify-items-center gap-2 rounded-lg border border-dashed px-6 pt-4 pb-6 text-center">
        <KeyTagEmptySceneArt className="max-w-full" />
        <h3 className="text-base font-semibold">No API keys yet</h3>
        <p className="text-muted-foreground max-w-[420px] text-sm text-balance">
          Create a key to call{" "}
          <span className="font-mono">{baseUrl.replace(/^https?:\/\//, "")}</span> from your server.
          Start with a test key: it never touches live data.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {canManage && props.onCreate && (
            <Button onClick={props.onCreate} className="h-9 px-4">
              {ICON_PLUS}
              Create key
            </Button>
          )}
          {props.docsHref && (
            <a
              href={props.docsHref}
              className="border-input hover:bg-muted focus-visible:ring-ring/50 inline-flex h-9 items-center gap-2 rounded-md border px-4 text-sm font-medium shadow-xs outline-none focus-visible:ring-3 [&_svg]:size-4"
            >
              <BookOpenIcon />
              Read the docs
            </a>
          )}
        </div>
        <CodeBlock
          language="shell"
          code={`# your first request\n$ curl ${baseUrl}/projects \\\n  -H "Authorization: Bearer $EXAMPLE_API_KEY"`}
          label="First request"
          className="mt-4 w-[520px] max-w-full"
        />
      </div>
    )
  else if (rows.length === 0)
    body = (
      <div className="text-muted-foreground grid justify-items-center gap-2 border-t px-6 py-10 text-center text-sm">
        No keys match.
        {q && (
          <Button variant="outline" size="sm" onClick={() => setQuery("")}>
            Clear search
          </Button>
        )}
      </div>
    )
  else
    body = (
      <>
        <div className="hidden border-t sm:block">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-10 px-4 pl-6">Name</TableHead>
                <TableHead className="h-10 px-4">Mode</TableHead>
                <TableHead className="h-10 px-4">Access</TableHead>
                <TableHead className="h-10 px-4">Last used</TableHead>
                <TableHead className="h-10 px-4">Expires</TableHead>
                <TableHead className="h-10 w-[52px] px-2">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((key) => {
                const off = statusOf(key, now) !== "active"
                return (
                  <TableRow key={key.id} className={cn(off && "text-muted-foreground")}>
                    <TableCell className="px-4 py-3 pl-6">
                      <div className="grid justify-items-start gap-1">
                        <b className="font-medium">{key.name}</b>
                        <KeyPrefix prefix={key.prefix} last4={key.last4} dim={off} />
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <EnvBadge environment={key.environment} dim={off} />
                    </TableCell>
                    <TableCell className="px-4 py-3">{ACCESS_LABEL[key.access]}</TableCell>
                    <TableCell className="px-4 py-3 tabular-nums">{lastUsed(key)}</TableCell>
                    <TableCell className="px-4 py-3 tabular-nums">{expires(key)}</TableCell>
                    <TableCell className="px-2 py-3 text-right">{menu(key)}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
        <ul className="grid border-t sm:hidden">
          {rows.map((key) => {
            const off = statusOf(key, now) !== "active"
            const facts: string[] = [
              ACCESS_LABEL[key.access],
              lastUsed(key),
            ]
            return (
              <li
                key={key.id}
                className={cn(
                  "flex items-start gap-3 border-b px-4 py-3 last:border-b-0",
                  off && "text-muted-foreground",
                )}
              >
                <div className="grid min-w-0 flex-1 justify-items-start gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="font-medium">{key.name}</b>
                    <EnvBadge environment={key.environment} dim={off} />
                  </div>
                  <KeyPrefix prefix={key.prefix} last4={key.last4} dim={off} />
                  {facts.length > 0 && (
                    <span className="text-muted-foreground text-[13px]">{facts.join(" · ")}</span>
                  )}
                </div>
                {menu(key)}
              </li>
            )
          })}
        </ul>
      </>
    )

  return (
    <section className="bg-card text-card-foreground w-full max-w-[720px] rounded-xl border text-sm shadow-xs">
      <header className="flex items-start justify-between gap-4 px-6 pt-6">
        <div className="grid gap-1">
          <h2 className="text-base leading-snug font-semibold">{title}</h2>
          <p className="text-muted-foreground">{description}</p>
        </div>
        {empty && createButton(false)}
      </header>
      <div
        className={cn("flex flex-wrap items-center gap-2 px-6 py-4", empty && "opacity-50")}
        inert={empty}
      >
        <div className="relative w-full sm:w-60">
          <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search keys…"
            aria-label="Search keys"
            className="h-8 pl-8"
          />
        </div>
        <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)}>
          <TabsList aria-label="Mode" className="h-8">
            {(["all", "live", "test"] as const).map((value) => (
              <TabsTrigger key={value} value={value} className="gap-1.5 px-2.5 text-[13px]">
                {value === "all" ? "All" : value === "live" ? "Live" : "Test"}
                <span className="text-muted-foreground text-xs tabular-nums">{count(value)}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        {!empty && (
          <>
            <span className="flex-1" />
            {createButton(true)}
          </>
        )}
      </div>
      {!canManage && !empty && (
        <p className="text-muted-foreground mx-6 mb-4 flex items-center gap-2 rounded-lg border p-3 text-[13px]">
          <InfoIcon className="size-4 flex-none" />
          You can see keys but not change them. Only owners and admins can create keys.
        </p>
      )}
      {body}
      <RenameKeyDialog
        key={renaming?.id}
        apiKey={renaming}
        names={all.map((key) => key.name)}
        onOpenChange={(open) => !open && setRenaming(null)}
        onRename={(name) =>
          renaming && props.onRename ? props.onRename(renaming, name) : undefined
        }
      />
      {props.onRoll && (
        <RollKeyDialog
          apiKey={rolling}
          open={rolling !== null}
          onOpenChange={(open) => !open && setRolling(null)}
          onRoll={props.onRoll}
          onRolled={setRevealed}
          now={now}
          locale={locale}
        />
      )}
      <RevealKeyDialog
        apiKey={revealed}
        open={revealed !== null}
        onDone={() => setRevealed(null)}
        title="Save your new key"
        picture={<KeyOnceGlassArt className="max-w-full" />}
      >
        <EnvSnippet />
      </RevealKeyDialog>
      {revoking && props.onRevoke && (
        <RevokeKeyDialog
          apiKey={revoking}
          open
          onOpenChange={(open) => !open && setRevoking(null)}
          onRevoke={() => props.onRevoke?.(revoking)}
          onRevoked={() => {
            setDropped((ids) => new Set(ids).add(revoking.id))
            setRevoking(null)
          }}
          onRoll={
            props.onRoll
              ? () => {
                  setRolling(revoking)
                  setRevoking(null)
                }
              : undefined
          }
          now={now}
          locale={locale}
        />
      )}
    </section>
  )
}

type ReactNodeList = ReactNode[]

/** The Rename dialog of a key. */
function RenameKeyDialog({
  apiKey,
  names,
  onOpenChange,
  onRename,
}: {
  apiKey: ApiKey | null
  names: readonly string[]
  onOpenChange: (open: boolean) => void
  onRename: (name: string) => ApiResult
}) {
  const [name, setName] = useState(apiKey?.name ?? "")
  const { pending, error, setError, run } = useApiAction()
  const trimmed = name.trim()
  const taken = trimmed !== apiKey?.name && names.includes(trimmed)
  const shown = taken ? ({ code: "name_taken" } as const) : error

  async function save() {
    if (!trimmed || taken) return
    if (await run(() => onRename(trimmed))) onOpenChange(false)
  }

  return (
    <Dialog open={apiKey !== null} onOpenChange={(open) => !pending && onOpenChange(open)}>
      <DialogContent className="sm:max-w-md">
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            void save()
          }}
        >
          <DialogHeader>
            <DialogTitle>Rename key</DialogTitle>
            <DialogDescription>The key itself doesn&apos;t change.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="rename-key-name">Name</Label>
            <Input
              id="rename-key-name"
              value={name}
              maxLength={64}
              onChange={(event) => {
                setName(event.target.value)
                setError(null)
              }}
              aria-invalid={shown !== null}
              aria-describedby={shown ? "rename-key-error" : undefined}
            />
            <ErrorText id="rename-key-error" error={shown} />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending || !trimmed || taken}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
