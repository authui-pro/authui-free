"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import { SearchIcon, XIcon, ArrowUpRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file d1cfca3b · MIT License · https://authui.pro/license

/** Anything the search can find: its label and extra words people type for it. */
export interface Searchable {
  label: string
  keywords?: readonly string[]
}

/** Whether every word of the query starts a word of the label or a keyword. */
export function matchesQuery(item: Searchable, query: string) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const haystack = [item.label, ...(item.keywords ?? [])].join(" ").toLowerCase()
  const parts = haystack.split(/[^\p{L}\p{N}]+/u)
  return words.every((word) => parts.some((part) => part.startsWith(word)))
}

/**
 * The search's state: the query and the input. With `shortcut`, / focuses the field from anywhere
 * on the page (not while typing in another field) and Escape clears it.
 */
export function useSettingsSearch({
  defaultQuery = "",
  shortcut = false,
  onChange,
}: {
  defaultQuery?: string
  shortcut?: boolean
  /** Each change of the query (analytics, or a search of your own). */
  onChange?: (query: string) => void
} = {}) {
  const [query, setQueryState] = useState(defaultQuery)
  const setQuery = (next: string) => {
    setQueryState(next)
    onChange?.(next)
  }
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!shortcut) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target?.closest("input, textarea, select, [contenteditable=true]")) return
      event.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [shortcut])

  return { query, setQuery, inputRef }
}

export type SettingsSearchState = ReturnType<typeof useSettingsSearch>

/** The search field: a search icon, a clear button once there is a query, the / hint. */
export function SettingsSearchInput({
  search,
  shortcut = false,
  label = "Search settings",
  className,
}: {
  search: SettingsSearchState
  shortcut?: boolean
  label?: string
  className?: string
}) {
  const { query, setQuery, inputRef } = search
  return (
    <div className={cn("relative", className)}>
      <SearchIcon aria-hidden="true" className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
      <Input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && query) {
            event.preventDefault()
            setQuery("")
          }
        }}
        placeholder={label}
        aria-label={label}
        autoComplete="off"
        className="pr-9 pl-8 [&::-webkit-search-cancel-button]:hidden"
      />
      {query ? (
        <button
          type="button"
          onClick={() => {
            setQuery("")
            inputRef.current?.focus()
          }}
          aria-label="Clear search"
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md outline-none focus-visible:ring-3"
        >
          <XIcon className="size-4" />
        </button>
      ) : (
        shortcut && (
          <Kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2">/</Kbd>
        )
      )}
    </div>
  )
}

/**
 * Nothing matched: what was searched, where such a setting may live instead (`children`), words to
 * try and the way out. `picture` replaces the search icon in a circle.
 */
export function SettingsSearchEmpty({
  query,
  picture,
  suggestions = [],
  onSuggest,
  onClear,
  link,
  children,
}: {
  query: string
  picture?: ReactNode
  suggestions?: readonly string[]
  onSuggest: (word: string) => void
  onClear: () => void
  /** Where the setting may really be, e.g. the organization's billing. */
  link?: { label: string; href: string }
  children?: ReactNode
}) {
  return (
    <div role="status" className="grid justify-items-center gap-2 px-6 py-8 text-center">
      {picture ?? (
        <span
          aria-hidden="true"
          className="bg-muted text-muted-foreground mb-2 grid size-12 place-items-center rounded-full"
        >
          <SearchIcon className="size-5" />
        </span>
      )}
      <h3 className="mt-1 text-base font-semibold">
        No settings match &ldquo;{query.trim()}&rdquo;
      </h3>
      <p className="text-muted-foreground max-w-[40ch] text-sm">
        {children ?? "Check the spelling, or try a shorter word."}
      </p>
      {suggestions.length > 0 && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-sm">
          <span className="text-muted-foreground">Try</span>
          {suggestions.map((word) => (
            <Button
              key={word}
              type="button"
              variant="secondary"
              size="xs"
              className="rounded-full"
              onClick={() => onSuggest(word)}
            >
              {word}
            </Button>
          ))}
        </div>
      )}
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <Button type="button" variant="outline" onClick={onClear}>
          Clear search
        </Button>
        {link && (
          <a
            href={link.href}
            className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring/50 inline-flex h-9 items-center gap-2 rounded-md px-4 text-sm font-medium outline-none focus-visible:ring-3"
          >
            {link.label}
            <ArrowUpRightIcon className="size-4" />
          </a>
        )}
      </div>
    </div>
  )
}
