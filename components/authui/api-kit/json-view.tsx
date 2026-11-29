"use client"

import { useState, type ReactNode } from "react"

import { ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { CodeFileName, CodeHeader, CodeSurface } from "./code-block"
import { CopyButton } from "./copy"
import { TOKEN_CLASS, TOKEN_CLASS_INVERTED, type TokenKind } from "./highlight"

// Copyright (c) 2026 AuthUI · shared file 5319cb89 · MIT License · https://authui.pro/license

interface JsonLine {
  depth: number
  path: string
  parts: { text: string; kind?: TokenKind }[]
  fold?: { path: string; open: boolean; summary: string; comma?: boolean }
}

function scalar(value: unknown): { text: string; kind: TokenKind } {
  if (typeof value === "string") return { text: JSON.stringify(value), kind: "string" }
  if (value === null || value === undefined) return { text: "null", kind: "number" }
  if (typeof value === "number" || typeof value === "boolean")
    return { text: String(value), kind: "number" }
  return { text: JSON.stringify(value), kind: "string" }
}

function lines(
  value: unknown,
  name: string | null,
  path: string,
  depth: number,
  comma: boolean,
  isOpen: (path: string, depth: number) => boolean,
  out: JsonLine[],
) {
  const head: JsonLine["parts"] = name === null ? [] : [{ text: name, kind: "key" }, { text: ": " }]
  const tail = comma ? [{ text: "," }] : []
  if (typeof value !== "object" || value === null) {
    out.push({ depth, path, parts: [...head, scalar(value), ...tail] })
    return
  }
  const entries: [string, unknown][] = Array.isArray(value)
    ? value.map((item, index) => [String(index), item])
    : Object.entries(value)
  const [open, close] = Array.isArray(value) ? ["[", "]"] : ["{", "}"]
  if (entries.length === 0) {
    out.push({ depth, path, parts: [...head, { text: open + close }, ...tail] })
    return
  }
  const count = entries.length
  const summary = Array.isArray(value)
    ? `${String(count)} ${count === 1 ? "item" : "items"}`
    : `${String(count)} ${count === 1 ? "key" : "keys"}`
  const expanded = depth === 0 || isOpen(path, depth)
  if (!expanded) {
    out.push({ depth, path, parts: [...head], fold: { path, open: false, summary, comma } })
    return
  }
  out.push({
    depth,
    path,
    parts: [...head, { text: open }],
    ...(depth > 0 && { fold: { path, open: true, summary } }),
  })
  entries.forEach(([key, item], index) =>
    lines(
      item,
      Array.isArray(value) ? null : JSON.stringify(key),
      path ? `${path}.${key}` : key,
      depth + 1,
      index < entries.length - 1,
      isOpen,
      out,
    ),
  )
  out.push({ depth, path: `${path}#end`, parts: [{ text: close }, ...tail] })
}

/**
 * A JSON payload with foldable objects and arrays (click `▸ "data": { 3 keys }` to open it).
 * Folded at first: the paths in `collapsed` ("data", "data.object", "items.0") and anything
 * deeper than `collapseDepth`. `highlightPaths` marks the lines of those keys.
 */
export function JsonView({
  value,
  collapsed,
  collapseDepth = Infinity,
  highlightPaths,
  title,
  header,
  actions,
  copy = true,
  lineNumbers = true,
  wrap = false,
  inverted = false,
  label = "JSON",
  className,
}: {
  value: unknown
  collapsed?: readonly string[]
  collapseDepth?: number
  highlightPaths?: readonly string[]
  /** A file name or id in the header: "req_8KdP2x". */
  title?: ReactNode
  /** The header's left side, e.g. `<HttpStatus code={200} reason="OK · 182 ms" />`. */
  header?: ReactNode
  actions?: ReactNode
  copy?: boolean
  lineNumbers?: boolean
  wrap?: boolean
  inverted?: boolean
  label?: string
  className?: string
}) {
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set())
  const isOpen = (path: string, depth: number) => {
    const initial = !(collapsed?.includes(path) ?? false) && depth <= collapseDepth
    return toggled.has(path) ? !initial : initial
  }
  const toggle = (path: string) =>
    setToggled((now) => {
      const next = new Set(now)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  const out: JsonLine[] = []
  lines(value, null, "", 0, false, isOpen, out)
  const colors = inverted ? TOKEN_CLASS_INVERTED : TOKEN_CLASS
  const muted = inverted ? "text-zinc-400" : "text-muted-foreground"
  const hasHeader = Boolean(title ?? header ?? actions ?? copy)

  return (
    <CodeSurface inverted={inverted} className={className}>
      <div role="group" aria-label={label}>
        {hasHeader && (
          <CodeHeader
            inverted={inverted}
            actions={
              <>
                {actions}
                {copy && (
                  <CopyButton
                    value={JSON.stringify(value, null, 2)}
                    label="Copy JSON"
                    className={cn(
                      inverted && "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100",
                    )}
                  />
                )}
              </>
            }
          >
            {header}
            {title && <CodeFileName>{title}</CodeFileName>}
          </CodeHeader>
        )}
        <pre
          className={cn(
            "m-0 min-w-0 overflow-x-auto py-3 font-mono text-[12.5px] leading-[1.6]",
            wrap && "break-all whitespace-pre-wrap",
          )}
        >
          <code className={cn("grid min-w-full font-[inherit]", !wrap && "w-max")}>
            {out.map((line, index) => {
              const marked = highlightPaths?.includes(line.path)
              return (
                <span
                  key={`${line.path}:${String(index)}`}
                  className={cn(
                    "relative block pr-4",
                    lineNumbers ? "pl-0" : "pl-4",
                    marked && [
                      "before:absolute before:inset-y-0 before:left-0 before:w-0.5",
                      inverted
                        ? "bg-blue-400/15 before:bg-blue-400"
                        : "bg-blue-500/10 before:bg-blue-600 dark:before:bg-blue-400",
                    ],
                  )}
                >
                  {lineNumbers && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-block w-[30px] pr-3.5 text-right tabular-nums select-none",
                        muted,
                      )}
                    >
                      {index + 1}
                    </span>
                  )}
                  {"  ".repeat(line.depth)}
                  {line.fold && (
                    <button
                      type="button"
                      aria-expanded={line.fold.open}
                      aria-label={`${line.fold.open ? "Fold" : "Unfold"} ${line.fold.path}`}
                      onClick={() => toggle(line.fold?.path ?? "")}
                      className={cn(
                        "-ml-4 inline-flex size-4 items-center justify-center rounded-sm align-[-3px]",
                        muted,
                        inverted ? "hover:text-zinc-100" : "hover:text-foreground",
                      )}
                    >
                      <ChevronRightIcon className={cn("size-3 transition-transform", line.fold.open && "rotate-90")} />
                    </button>
                  )}
                  {line.parts.map((part, at) =>
                    part.kind ? (
                      <span key={at} className={colors[part.kind]}>
                        {part.text}
                      </span>
                    ) : (
                      part.text
                    ),
                  )}
                  {line.fold && !line.fold.open && (
                    <>
                      <button
                        type="button"
                        onClick={() => toggle(line.fold?.path ?? "")}
                        className={cn(
                          "rounded border px-1 text-xs",
                          inverted
                            ? "border-zinc-700 bg-zinc-900 text-zinc-400"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {line.fold.summary}
                      </button>
                      {line.fold.comma ? "," : ""}
                    </>
                  )}
                </span>
              )
            })}
          </code>
        </pre>
      </div>
    </CodeSurface>
  )
}
