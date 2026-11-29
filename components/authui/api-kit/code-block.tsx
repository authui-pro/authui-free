"use client"

import { useState, type ReactNode } from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { cn } from "@/lib/utils"

import { CopyButton } from "./copy"
import { highlight, TOKEN_CLASS, TOKEN_CLASS_INVERTED, type CodeLanguage } from "./highlight"

// Copyright (c) 2026 AuthUI · shared file f4f5dcf6 · MIT License · https://authui.pro/license

/** The language tabs every sample uses, in this order and with these labels. */
export const CODE_LANGUAGES = {
  curl: { label: "cURL", language: "shell" },
  node: { label: "Node.js", language: "js" },
  python: { label: "Python", language: "python" },
  go: { label: "Go", language: "go" },
  php: { label: "PHP", language: "php" },
} as const satisfies Record<string, { label: string; language: CodeLanguage }>

/** One tab of `CodeTabs`. */
export interface CodeSample {
  value: string
  label: string
  language: CodeLanguage
  code: string
}

/** How the lines are shown; shared by `CodeBlock`, `CodeTabs` and `JsonView`. */
export interface CodeDisplay {
  /** Numbers in a 30px gutter. */
  lineNumbers?: boolean
  /** 1-based lines to mark (the edited or selected line). */
  highlightLines?: readonly number[]
  /** Soft-wrap long lines (narrow dialogs); otherwise they scroll inside the block. */
  wrap?: boolean
  /** A right-edge fade so a cut line reads as scrollable (narrow columns). */
  fade?: boolean
  /** The always-dark pane: terminal output and the docs split only. */
  inverted?: boolean
}

/** The block's frame: border, radius, the code background. */
export function CodeSurface({
  inverted = false,
  className,
  children,
}: {
  inverted?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border text-left",
        inverted ? "border-zinc-800 bg-zinc-950 text-zinc-100" : "bg-muted/50 text-foreground",
        className,
      )}
    >
      {children}
    </div>
  )
}

/** The 40px header row: a file name, tabs or a response line on the left, actions on the right. */
export function CodeHeader({
  inverted = false,
  actions,
  className,
  children,
}: {
  inverted?: boolean
  actions?: ReactNode
  className?: string
  children?: ReactNode
}) {
  return (
    <div
      className={cn(
        "flex min-h-10 min-w-0 items-center gap-2 border-b py-1 pr-2 pl-3 text-xs",
        inverted ? "border-zinc-800 text-zinc-400" : "text-muted-foreground",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>
      {actions && <div className="flex flex-none items-center gap-1">{actions}</div>}
    </div>
  )
}

/** A file name or id in a code header: ".env", "req_8KdP2x". */
export function CodeFileName({ children }: { children: ReactNode }) {
  return <span className="truncate font-mono text-xs">{children}</span>
}

/** The highlighted lines themselves, in a scrolling `<pre>`. */
export function CodeLines({
  code,
  language = "text",
  lineNumbers = false,
  highlightLines,
  wrap = false,
  fade = false,
  inverted = false,
  className,
}: CodeDisplay & { code: string; language?: CodeLanguage; className?: string }) {
  const lines = highlight(code.replace(/\n$/, ""), language)
  const colors = inverted ? TOKEN_CLASS_INVERTED : TOKEN_CLASS
  return (
    <pre
      className={cn(
        "m-0 min-w-0 overflow-x-auto py-3 font-mono text-[12.5px] leading-[1.6] [tab-size:2]",
        wrap && "break-all whitespace-pre-wrap",
        fade && "[mask-image:linear-gradient(to_right,#000_calc(100%-32px),transparent)]",
        className,
      )}
    >
      <code className={cn("grid min-w-full font-[inherit]", !wrap && "w-max")}>
        {lines.map((tokens, index) => {
          const marked = highlightLines?.includes(index + 1)
          return (
            <span
              key={index}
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
                    inverted ? "text-zinc-400" : "text-muted-foreground",
                  )}
                >
                  {index + 1}
                </span>
              )}
              {tokens.length === 0 || (tokens.length === 1 && tokens[0]?.text === "")
                ? " "
                : tokens.map((token, at) =>
                    token.kind ? (
                      <span key={at} className={colors[token.kind]}>
                        {token.text}
                      </span>
                    ) : (
                      token.text
                    ),
                  )}
            </span>
          )
        })}
      </code>
    </pre>
  )
}

/**
 * A code block. With a `title` (file name), a `header` (e.g. `<HttpStatus code={200} />`) or
 * `actions` it gets a header row with the copy button at its end; without one the copy button
 * sits top-right beside the lines (never over them).
 */
export function CodeBlock({
  code,
  language = "text",
  title,
  header,
  actions,
  copy = true,
  copyValue,
  label,
  className,
  ...display
}: CodeDisplay & {
  code: string
  language?: CodeLanguage
  title?: ReactNode
  header?: ReactNode
  actions?: ReactNode
  copy?: boolean
  /** What Copy copies, when it differs from what is shown. */
  copyValue?: string
  /** Accessible name of the block: "Request", "Response body". */
  label?: string
  className?: string
}) {
  const copyButton = copy ? (
    <CopyButton
      value={copyValue ?? code}
      label="Copy code"
      className={cn(display.inverted && "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100")}
    />
  ) : null
  const hasHeader = Boolean(title ?? header ?? actions)
  return (
    <CodeSurface inverted={display.inverted} className={className}>
      <div role="group" aria-label={label}>
        {hasHeader && (
          <CodeHeader
            inverted={display.inverted}
            actions={
              (actions ?? copyButton) && (
                <>
                  {actions}
                  {copyButton}
                </>
              )
            }
          >
            {header}
            {title && <CodeFileName>{title}</CodeFileName>}
          </CodeHeader>
        )}
        {hasHeader || !copyButton ? (
          <CodeLines code={code} language={language} {...display} />
        ) : (
          <div className="flex min-w-0 items-start">
            <CodeLines code={code} language={language} className="flex-1" {...display} />
            <div className="flex-none p-2">{copyButton}</div>
          </div>
        )}
      </div>
    </CodeSurface>
  )
}

/** Tab classes for a header row: 28px, transparent track, the active tab raised. */
function tabClasses(inverted: boolean) {
  return {
    list: "h-7! gap-0.5 bg-transparent p-0",
    trigger: cn(
      "h-7! flex-none rounded-md px-2 text-xs",
      inverted
        ? "text-zinc-400 hover:text-zinc-100 aria-selected:border-transparent! aria-selected:bg-zinc-800! aria-selected:text-zinc-50!"
        : "aria-selected:border-border aria-selected:shadow-none",
    ),
  }
}

/**
 * Samples of one request in several languages: tabs in the header (cURL · Node.js · Python ·
 * Go · PHP, see `CODE_LANGUAGES`), the copy button copies the shown sample. Controlled with
 * `value` + `onValueChange`, or not.
 */
export function CodeTabs({
  samples,
  value,
  defaultValue,
  onValueChange,
  actions,
  copy = true,
  label = "Code samples",
  className,
  ...display
}: CodeDisplay & {
  samples: readonly CodeSample[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  actions?: ReactNode
  copy?: boolean
  label?: string
  className?: string
}) {
  const [own, setOwn] = useState(defaultValue ?? samples[0]?.value ?? "")
  const current = value ?? own
  const shown = samples.find((sample) => sample.value === current) ?? samples[0]
  const inverted = display.inverted ?? false
  const classes = tabClasses(inverted)
  return (
    <CodeSurface inverted={inverted} className={className}>
      <Tabs
        value={shown?.value ?? ""}
        onValueChange={(next) => {
          setOwn(next)
          onValueChange?.(next)
        }}
        className="gap-0"
      >
        <CodeHeader
          inverted={inverted}
          className="pl-2"
          actions={
            <>
              {actions}
              {copy && shown && (
                <CopyButton
                  value={shown.code}
                  label="Copy code"
                  className={cn(inverted && "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100")}
                />
              )}
            </>
          }
        >
          <TabsList aria-label={label} className={cn(classes.list, "max-w-full overflow-x-auto")}>
            {samples.map((sample) => (
              <TabsTrigger key={sample.value} value={sample.value} className={classes.trigger}>
                {sample.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </CodeHeader>
        {samples.map((sample) => (
          <TabsContent key={sample.value} value={sample.value} className="min-w-0">
            <CodeLines code={sample.code} language={sample.language} {...display} />
          </TabsContent>
        ))}
      </Tabs>
    </CodeSurface>
  )
}

/** Language tabs outside a code block (36px row above a sample or a whole docs column). */
export function LanguageTabs({
  options,
  value,
  onValueChange,
  label = "Language",
  className,
}: {
  options: readonly { value: string; label: string }[]
  value: string
  onValueChange: (value: string) => void
  label?: string
  className?: string
}) {
  return (
    <Tabs value={value} onValueChange={onValueChange} className={className}>
      <TabsList aria-label={label} className="max-w-full overflow-x-auto">
        {options.map((option) => (
          <TabsTrigger key={option.value} value={option.value} className="flex-none">
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
