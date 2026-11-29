import { Fragment, type ReactNode } from "react"

import { SendIcon, MailIcon, Trash2Icon, DatabaseIcon, FileTextIcon, WrenchIcon, TriangleAlertIcon, HashIcon } from "lucide-react"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"

import type { ToolKind, ToolPreview, ToolRequest } from "./tool-request"

// Copyright (c) 2026 AuthUI · shared file 5d35d051 · MIT License · https://authui.pro/license

/** The tool's icon by what it acts on. */
export function ToolKindIcon({ kind }: { kind?: ToolKind }) {
  if (kind === "message")
    return (
      <SendIcon />
    )
  if (kind === "email")
    return (
      <MailIcon />
    )
  if (kind === "delete")
    return (
      <Trash2Icon />
    )
  if (kind === "data")
    return (
      <DatabaseIcon />
    )
  if (kind === "file")
    return (
      <FileTextIcon />
    )
  return (
    <WrenchIcon />
  )
}

/** “Run `post_message`?” with the tool's icon in a tile and what it does under it. */
export function ToolHeading({
  request,
  title,
  className,
}: {
  request: ToolRequest
  /** Instead of “Run `tool`?”. */
  title?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex min-w-0 items-start gap-3", className)}>
      <span className="bg-muted text-foreground grid size-8 shrink-0 place-items-center rounded-md [&_svg]:size-4">
        <ToolKindIcon kind={request.kind} />
      </span>
      <div className="grid min-w-0 gap-0.5">
        <p className="m-0 text-sm font-medium">
          {title ?? (
            <>
              Run <code className="font-mono">{request.tool}</code>?
            </>
          )}
        </p>
        <p className="text-muted-foreground m-0 text-[13px] leading-snug">{request.summary}</p>
      </div>
    </div>
  )
}

/** The risk in a pill: red for what can't be undone, amber otherwise. */
export function RiskBadge({
  children,
  tone = "warning",
  className,
}: {
  children: ReactNode
  tone?: "warning" | "danger"
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium whitespace-nowrap [&_svg]:size-3.5",
        tone === "danger"
          ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
          : "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
        className,
      )}
    >
      {tone === "warning" && (
        <TriangleAlertIcon />
      )}
      {children}
    </span>
  )
}

/** “Why: …”, the agent's reason. */
export function ToolReason({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground m-0 text-[13px] leading-snug">
      <strong className="text-foreground font-medium">Why:</strong> {children}
    </p>
  )
}

/** The arguments as a two-column table (names in mono on a muted column). */
export function ToolParams({
  request,
  input,
}: {
  request: ToolRequest
  input?: Record<string, string>
}) {
  const fields = (request.fields ?? []).filter((field) => field.shown !== false)
  if (fields.length === 0) return null
  return (
    <dl className="m-0 grid grid-cols-[auto_1fr] overflow-hidden rounded-md border font-mono text-xs">
      {fields.map((field, index) => (
        <Fragment key={field.name}>
          <dt
            className={cn("bg-muted/60 text-muted-foreground px-3 py-2", index > 0 && "border-t")}
          >
            {field.name}
          </dt>
          <dd className={cn("m-0 min-w-0 px-3 py-2 break-all", index > 0 && "border-t")}>
            {input?.[field.name] ?? field.value}
          </dd>
        </Fragment>
      ))}
    </dl>
  )
}

/** What the result will look like: a message, a file, or a diff. */
export function ToolPreviewView({ preview }: { preview: ToolPreview }) {
  if (preview.type === "message")
    return (
      <div className="grid gap-1.5 rounded-md border p-3 text-[13px]">
        <p className="text-muted-foreground m-0 flex items-center gap-1 text-xs [&_svg]:size-3.5">
          <HashIcon />
          <strong className="text-foreground font-medium">
            {preview.channel.replace(/^#/, "")}
          </strong>
          · preview
        </p>
        <p className="m-0 leading-snug">{preview.text}</p>
      </div>
    )
  if (preview.type === "file")
    return (
      <div className="flex items-center gap-3 rounded-md border px-3 py-2">
        <span className="bg-muted text-muted-foreground grid size-7 shrink-0 place-items-center rounded-md [&_svg]:size-4">
          <FileTextIcon />
        </span>
        <span className="grid min-w-0">
          <span className="truncate text-[13px] font-medium">{preview.name}</span>
          {preview.meta && <span className="text-muted-foreground text-xs">{preview.meta}</span>}
        </span>
      </div>
    )
  return (
    <pre className="bg-muted/40 m-0 overflow-x-auto rounded-md border py-2 font-mono text-xs leading-relaxed">
      {preview.lines.map((line, index) => (
        <span
          key={index}
          className={cn(
            "block border-l-2 border-transparent px-3 whitespace-pre",
            line.change === "remove" &&
              "border-red-500 bg-red-50 text-red-800 dark:bg-red-950/60 dark:text-red-200",
            line.change === "add" &&
              "border-green-600 bg-green-50 text-green-800 dark:bg-green-950/60 dark:text-green-200",
          )}
        >
          <span className="sr-only">
            {line.change === "remove" ? "Removed: " : line.change === "add" ? "Added: " : ""}
          </span>
          <span aria-hidden="true">
            {line.change === "remove" ? "- " : line.change === "add" ? "+ " : "  "}
          </span>
          {line.text}
        </span>
      ))}
    </pre>
  )
}

/** A row of key hints: “Enter Approve · Esc Deny”. */
export function KeyHints({
  hints,
  id,
  className,
}: {
  hints: readonly { keys: readonly string[]; label: string }[]
  id?: string
  className?: string
}) {
  return (
    <p
      id={id}
      className={cn(
        "text-muted-foreground m-0 flex flex-wrap items-center gap-1.5 text-xs",
        className,
      )}
    >
      {hints.map((hint, index) => (
        <Fragment key={hint.label}>
          {index > 0 && <span aria-hidden="true">·</span>}
          {hint.keys.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
          {hint.label}
        </Fragment>
      ))}
    </p>
  )
}
