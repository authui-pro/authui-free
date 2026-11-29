"use client"

import { useRef, type ReactNode } from "react"

import { CircleAlertIcon, GripVerticalIcon, GlobeIcon, XIcon, PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 4d96fbb5 · MIT License · https://authui.pro/license

/** An address someone can open: http(s) with a host that has a dot ("https://example.com"). */
export function isFullUrl(value: string) {
  try {
    const url = new URL(value.trim())
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".")
  } catch {
    return false
  }
}

/** The error for a text over its limit ("Use 30 characters or fewer. Remove 1 character."). */
export function overLimit(value: string, limit: number) {
  const over = value.length - limit
  if (over <= 0) return null
  return `Use ${String(limit)} characters or fewer. Remove ${String(over)} character${over === 1 ? "" : "s"}.`
}

/**
 * A labelled text field (one line, or several with `multiline`). With `counter`, the count shows
 * beside the label ("148/160") and going over is an error; without, `limit` is the max length.
 */
export function TextField({
  id,
  label,
  value,
  onChange,
  onBlur,
  limit,
  counter = false,
  multiline = false,
  hint,
  error,
  aside,
  required = false,
  disabled = false,
  placeholder,
  autoComplete,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  limit?: number
  counter?: boolean
  multiline?: boolean
  hint?: ReactNode
  error?: string | null
  /** Shown beside the label, e.g. "Saved" or "Optional". */
  aside?: ReactNode
  required?: boolean
  disabled?: boolean
  placeholder?: string
  autoComplete?: string
}) {
  const counted = counter && limit !== undefined
  const left = counted ? limit - value.length : 0
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  const common = {
    id,
    value,
    disabled,
    placeholder,
    required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    maxLength: counted ? undefined : limit,
  }
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        <span className="flex items-center gap-2">
          {aside}
          {counted && (
            <span
              aria-hidden="true"
              className={cn(
                "text-xs tabular-nums",
                left < 0
                  ? "text-destructive font-medium"
                  : left <= 12
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-muted-foreground",
              )}
            >
              {value.length}/{limit}
            </span>
          )}
        </span>
      </div>
      {multiline ? (
        <Textarea
          {...common}
          rows={3}
          className="min-h-20 resize-none"
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
        />
      ) : (
        <Input
          {...common}
          autoComplete={autoComplete}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
        />
      )}
      {(error || hint || (counted && left >= 0 && left <= 20)) && (
        <div className="flex items-start justify-between gap-3 text-xs">
          {error ? (
            <p id={`${id}-error`} className="text-destructive flex items-center gap-1.5">
              <CircleAlertIcon className="size-3.5 flex-none" />
              {error}
            </p>
          ) : (
            <p id={`${id}-hint`} className="text-muted-foreground">
              {hint}
            </p>
          )}
          {counted && left >= 0 && left <= 20 && (
            <p aria-live="polite" className="text-muted-foreground flex-none tabular-nums">
              {left} character{left === 1 ? "" : "s"} left
            </p>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * A list of links: one field each with Remove, Add link up to `limit`. With `sortable`, each has a
 * handle to drag, and the handle moves the link with the arrow keys. `empty` shows with no links.
 */
export function LinksEditor({
  id,
  label = "Links",
  links,
  onChange,
  onCommit,
  limit,
  sortable = false,
  empty,
  disabled = false,
}: {
  id: string
  label?: string
  links: readonly string[]
  onChange: (links: string[]) => void
  /** A change is finished (a field left, a link removed or moved): save-as-you-go uses it. */
  onCommit?: (links: string[]) => void
  limit: number
  sortable?: boolean
  empty?: ReactNode
  disabled?: boolean
}) {
  const dragged = useRef<number | null>(null)
  const list = useRef<HTMLUListElement>(null)
  const full = links.length >= limit

  function move(from: number, to: number) {
    if (to < 0 || to >= links.length || from === to) return
    const next = [...links]
    const [link] = next.splice(from, 1)
    if (link === undefined) return
    next.splice(to, 0, link)
    onChange(next)
    onCommit?.(next)
  }

  function add() {
    onChange([...links, ""])
    // Focus the new field once it is drawn.
    requestAnimationFrame(() => {
      const inputs = list.current?.querySelectorAll("input")
      inputs?.[inputs.length - 1]?.focus()
    })
  }

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label id={`${id}-label`}>{label}</Label>
        <span className="text-muted-foreground text-xs tabular-nums">
          {links.length} of {limit}
        </span>
      </div>
      {links.length === 0 && empty}
      {links.length > 0 && (
        <ul ref={list} aria-labelledby={`${id}-label`} className="grid gap-2">
          {links.map((link, index) => {
            const invalid = link.trim() !== "" && !isFullUrl(link)
            return (
              <li
                key={index}
                className="grid gap-1.5"
                onDragOver={(event) => {
                  if (dragged.current !== null) event.preventDefault()
                }}
                onDrop={(event) => {
                  event.preventDefault()
                  if (dragged.current !== null) move(dragged.current, index)
                  dragged.current = null
                }}
              >
                <div className="flex items-center gap-1.5">
                  {sortable && (
                    <button
                      type="button"
                      draggable={!disabled}
                      disabled={disabled}
                      aria-label={`Move link ${String(index + 1)}. Use the up and down arrow keys.`}
                      className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 grid h-8 w-5 flex-none cursor-grab place-items-center rounded-md outline-none focus-visible:ring-3 disabled:cursor-not-allowed"
                      onDragStart={() => {
                        dragged.current = index
                      }}
                      onKeyDown={(event) => {
                        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
                        event.preventDefault()
                        const to = index + (event.key === "ArrowUp" ? -1 : 1)
                        move(index, to)
                        // Keep the focus on the handle of the link that moved.
                        requestAnimationFrame(() => {
                          const handles =
                            list.current?.querySelectorAll<HTMLButtonElement>("button[draggable]")
                          handles?.[Math.max(0, Math.min(to, links.length - 1))]?.focus()
                        })
                      }}
                    >
                      <GripVerticalIcon className="size-4" />
                    </button>
                  )}
                  <div className="relative min-w-0 flex-1">
                    <GlobeIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
                    <Input
                      type="url"
                      inputMode="url"
                      value={link}
                      disabled={disabled}
                      placeholder="https://"
                      aria-label={`Link ${String(index + 1)}`}
                      aria-invalid={invalid || undefined}
                      aria-describedby={invalid ? `${id}-${String(index)}-error` : undefined}
                      className="pl-8"
                      onChange={(event) =>
                        onChange(links.map((old, at) => (at === index ? event.target.value : old)))
                      }
                      onBlur={() => onCommit?.([...links])}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={disabled}
                    aria-label={`Remove link ${String(index + 1)}`}
                    onClick={() => {
                      const next = links.filter((_, at) => at !== index)
                      onChange(next)
                      onCommit?.(next)
                    }}
                  >
                    <XIcon className="size-4" />
                  </Button>
                </div>
                {invalid && (
                  <p
                    id={`${id}-${String(index)}-error`}
                    className={cn(
                      "text-destructive flex items-center gap-1.5 text-xs",
                      sortable && "pl-6.5",
                    )}
                  >
                    <CircleAlertIcon className="size-3.5 flex-none" />
                    Enter a full URL, like https://example.com
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {(links.length > 0 || !empty) && (
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || full}
            onClick={add}
          >
            <PlusIcon />
            {full ? `${String(limit)} of ${String(limit)} links` : "Add link"}
          </Button>
        </div>
      )}
    </div>
  )
}

/** The empty links state: a picture (or icon), a line, and Add link. */
export function NoLinks({
  art,
  onAdd,
  disabled = false,
}: {
  art: ReactNode
  onAdd: () => void
  disabled?: boolean
}) {
  return (
    <div className="grid justify-items-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center">
      {art}
      <p className="text-sm font-medium">No links yet</p>
      <p className="text-muted-foreground text-xs">Add your site, portfolio or a social profile.</p>
      <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={onAdd}>
        <PlusIcon />
        Add link
      </Button>
    </div>
  )
}
