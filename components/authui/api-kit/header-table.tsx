import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 12262de5 · MIT License · https://authui.pro/license

/** One row: a header name (or a meta label) and its value. */
export interface HeaderEntry {
  name: string
  value: ReactNode
  /** Muted text after the value: "00:00 UTC". */
  note?: ReactNode
  /** One line with an ellipsis (signatures, tokens). */
  truncate?: boolean
}

/**
 * Headers or metadata as a two-column key/value table (mono). The key column grows to the longest
 * key (at least 120px); give several tables on one view the same `keyWidth` so their values start
 * at one x. `stack` puts each key above its value (columns narrower than ~360px).
 */
export function HeaderTable({
  rows,
  keyWidth,
  stack = false,
  label,
  className,
}: {
  rows: readonly HeaderEntry[] | Readonly<Record<string, string>>
  /** A fixed key column in px. */
  keyWidth?: number
  stack?: boolean
  label?: string
  className?: string
}) {
  const entries: readonly HeaderEntry[] = Array.isArray(rows)
    ? (rows as readonly HeaderEntry[])
    : Object.entries(rows).map(([name, value]) => ({ name, value }))
  return (
    <dl
      aria-label={label}
      className={cn(
        "m-0 grid min-w-0 overflow-hidden rounded-lg border font-mono text-[12.5px]",
        stack
          ? "grid-cols-[minmax(0,1fr)]"
          : keyWidth === undefined && "grid-cols-[minmax(120px,max-content)_minmax(0,1fr)]",
        className,
      )}
      style={
        !stack && keyWidth !== undefined
          ? { gridTemplateColumns: `${String(keyWidth)}px minmax(0, 1fr)` }
          : undefined
      }
    >
      {entries.map((entry, index) => (
        <div key={`${entry.name}:${String(index)}`} className="contents">
          <dt
            className={cn(
              "text-muted-foreground min-w-0 px-3 break-all",
              stack ? "pt-2 pb-0.5" : "bg-muted/30 py-2",
              index > 0 && "border-t",
            )}
          >
            {entry.name}
          </dt>
          <dd
            className={cn(
              "text-foreground m-0 min-w-0 px-3",
              stack ? "pb-2" : "py-2",
              !stack && index > 0 && "border-t",
              entry.truncate ? "truncate" : "[overflow-wrap:anywhere]",
            )}
          >
            {entry.value}
            {entry.note && (
              <span className="text-muted-foreground ml-2 font-sans text-[13px]">{entry.note}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
