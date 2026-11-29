"use client"

import { useId, useState, type ReactNode } from "react"

import { SearchIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"

import { cn } from "@/lib/utils"

import type { ApiScope, KeyScopes, ScopeLevel } from "../api-kit/types"
import { KEY_RESOURCES, levelsOf } from "./scopes"

// Copyright (c) 2026 AuthUI · shared file 1dd30937 · MIT License · https://authui.pro/license

/** `text` with every case-insensitive match of `query` marked. */
function marked(text: string, query: string): ReactNode {
  const q = query.trim().toLowerCase()
  if (!q) return text
  const parts: ReactNode[] = []
  let from = 0
  let at = text.toLowerCase().indexOf(q)
  while (at !== -1) {
    if (at > from) parts.push(text.slice(from, at))
    parts.push(
      <mark key={at} className="rounded-[2px] bg-amber-200 px-px text-inherit dark:bg-amber-500/40">
        {text.slice(at, at + q.length)}
      </mark>,
    )
    from = at + q.length
    at = text.toLowerCase().indexOf(q, from)
  }
  if (from < text.length) parts.push(text.slice(from))
  return parts
}

/** Whether a resource matches a search (name, id or description). */
const matches = (resource: ApiScope, query: string) => {
  const q = query.trim().toLowerCase()
  return (
    !q ||
    [resource.label, resource.id, resource.description ?? ""].some((text) =>
      text.toLowerCase().includes(q),
    )
  )
}

/**
 * What a key may do, resource by resource: Read and Write checkboxes (Write includes Read; a
 * read-only resource has Write disabled). Controlled: `value` + `onChange`. `search` adds a
 * filter that marks its matches and says how many resources it hides. `inset` lines the rows up
 * with a card's 24px edge ("card") or puts them in a bordered box ("box", in dialogs and steps).
 */
export function ScopeMatrix({
  value,
  onChange,
  resources = KEY_RESOURCES,
  search = false,
  defaultQuery = "",
  disabled = false,
  inset = "box",
  className,
}: {
  value: KeyScopes
  onChange: (scopes: KeyScopes) => void
  resources?: readonly ApiScope[]
  search?: boolean
  /** The search typed in at first (previews, a link from a docs page). */
  defaultQuery?: string
  disabled?: boolean
  inset?: "card" | "box"
  className?: string
}) {
  const id = useId()
  const [query, setQuery] = useState(defaultQuery)
  const shown = search ? resources.filter((resource) => matches(resource, query)) : resources
  const hidden = resources.length - shown.length
  const levelOf = (resource: ApiScope): ScopeLevel => value[resource.id] ?? "none"
  const set = (resource: ApiScope, level: ScopeLevel) =>
    onChange({ ...value, [resource.id]: level })
  const edge = inset === "card" ? "px-6" : "px-3"
  const cell = "grid w-16 flex-none place-items-center"

  return (
    <div className={cn("grid min-w-0", className)}>
      {search && (
        <div className={cn("pb-4", inset === "card" && "px-6")}>
          <div className="relative">
            <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search resources…"
              aria-label="Search resources"
              className="h-9 pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="text-muted-foreground absolute top-1/2 right-2 -translate-y-1/2"
              >
                <XIcon />
              </Button>
            )}
          </div>
        </div>
      )}
      <div
        role="table"
        aria-label="Access per resource"
        className={cn("grid", inset === "box" ? "overflow-hidden rounded-lg border" : "border-t")}
      >
        <div
          role="row"
          className={cn(
            "bg-muted/50 text-muted-foreground flex h-10 items-center gap-2 text-[13px] font-medium",
            edge,
          )}
        >
          <span role="columnheader" className="flex-1">
            Resource
          </span>
          <span role="columnheader" className={cell}>
            Read
          </span>
          <span role="columnheader" className={cell}>
            Write
          </span>
        </div>
        {shown.map((resource) => {
          const level = levelOf(resource)
          const canWrite = levelsOf(resource).includes("write")
          const readId = `${id}-${resource.id}-read`
          return (
            <div
              key={resource.id}
              role="row"
              className={cn("flex min-h-[52px] items-center gap-2 border-t py-3", edge)}
            >
              <span role="cell" className="grid min-w-0 flex-1 leading-[1.35]">
                <label htmlFor={readId} className="font-medium">
                  {marked(resource.label, query)}
                </label>
                <span className="text-muted-foreground text-[12.5px]">
                  {resource.description && <>{marked(resource.description, query)} · </>}
                  <span className="font-mono text-xs">{marked(resource.id, query)}</span>
                  {!canWrite && " · read only"}
                </span>
              </span>
              <span role="cell" className={cell}>
                <Checkbox
                  id={readId}
                  aria-label={`Read ${resource.label}`}
                  checked={level !== "none"}
                  disabled={disabled}
                  onCheckedChange={(checked) => set(resource, checked === true ? "read" : "none")}
                />
              </span>
              <span role="cell" className={cell}>
                <Checkbox
                  aria-label={
                    canWrite ? `Write ${resource.label}` : `${resource.label} can only be read`
                  }
                  checked={level === "write"}
                  disabled={disabled || !canWrite}
                  onCheckedChange={(checked) => set(resource, checked === true ? "write" : "read")}
                />
              </span>
            </div>
          )
        })}
        {hidden > 0 && (
          <div
            className={cn(
              "text-muted-foreground flex min-h-11 items-center justify-between gap-4 border-t py-2 text-[13px]",
              edge,
            )}
          >
            <span>
              {shown.length === 0 ? "No resource matches. " : ""}
              {hidden} {shown.length === 0 ? "" : "more "}
              {hidden === 1 ? "resource" : "resources"} hidden by search
            </span>
            <Button
              type="button"
              variant="link"
              onClick={() => setQuery("")}
              className="text-foreground h-auto p-0 text-[13px] underline underline-offset-3"
            >
              Clear search
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
