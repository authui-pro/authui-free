"use client"

import { ChevronsUpDownIcon, CheckIcon, BookOpenIcon, DatabaseIcon, KeyRoundIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { CodeBlock } from "../api-kit/code-block"
import { ErrorText } from "../api-kit/error-text"
import { EnvBadge } from "../api-kit/status-badge"
import type { Environment } from "../api-kit/types"
import { useApiAction, type ApiResult } from "../api-kit/use-api-action"
import { useEnvironmentChange, type EnvironmentRow } from "../api-keys-kit/go-live-dialog"
import { EnvironmentBar as GoLiveBar } from "../api-keys-kit/go-live-dialog"
import { SandboxBucketTonalArt } from "../illustrations/sandbox-bucket-tonal-art"

// Copyright (c) 2026 AuthUI · environment-menu 1.0.0 · MIT License · https://authui.pro/license

export interface EnvironmentMenuProps {
  /** The workspace in the switcher: its name and 1–2 letters for the logo. */
  workspace: { name: string; initials: string }
  /** The mode your app shows: test data or live data. */
  environment: Environment
  /** Switch the mode on your backend (or in the session) and reload what the page shows. */
  onEnvironmentChange: (next: Environment) => void | Promise<void>
  /** "How test mode works": open your docs. Left out: no link. */
  onHelp?: () => void
  /** Opens the menu at once (a preview of it). */
  defaultOpen?: boolean
  /** What changes between the modes, for the go-live confirmation. */
  rows?: readonly EnvironmentRow[]
  className?: string
}

const ASK_AGAIN = true

/** The mode change, with the go-live confirmation when it's on. */
function useModeChange(props: {
  environment: Environment
  onEnvironmentChange: (next: Environment) => void | Promise<void>
  rows?: readonly EnvironmentRow[]
}) {
  return useEnvironmentChange({ ...props, askAgain: ASK_AGAIN })
}

const MODES: readonly { value: Environment; hint: string }[] = [
  { value: "live", hint: "Real customers and payments" },
  { value: "test", hint: "Sample data only" },
]

/**
 * The workspace switcher with the mode: the logo carries an amber dot and a Test badge in test
 * mode; its menu picks Live or Test
 * (going live asks first)
 * .
 */
export function EnvironmentMenu(props: EnvironmentMenuProps) {
  const { request, dialog } = useModeChange(props)
  const test = props.environment === "test"
  return (
    <>
      <DropdownMenu defaultOpen={props.defaultOpen}>
        <DropdownMenuTrigger
          className={cn(
            "bg-background hover:bg-muted/60 focus-visible:ring-ring/50 dark:bg-input/30 ring-border flex w-full items-center gap-2 rounded-lg p-2 text-left shadow-xs ring-1 outline-none focus-visible:ring-3",
            props.className,
          )}
        >
          <span className="bg-foreground text-background relative grid size-7 flex-none place-items-center rounded-lg text-xs font-bold">
            {props.workspace.initials}
            {test && (
              <span
                aria-hidden="true"
                className="ring-background absolute -right-1 -bottom-1 size-2.5 rounded-full bg-amber-600 ring-2 dark:bg-amber-400"
              />
            )}
          </span>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="truncate text-sm font-semibold">{props.workspace.name}</span>
            {test && <EnvBadge environment="test" className="justify-self-start" />}
          </span>
          <ChevronsUpDownIcon className="text-muted-foreground size-4 flex-none" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[300px]">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Environment</DropdownMenuLabel>
            {MODES.map((mode) => (
              <DropdownMenuItem
                key={mode.value}
                onClick={() => request(mode.value)}
                className={cn("gap-2.5 py-2", mode.value === props.environment && "bg-accent")}
              >
                <EnvBadge environment={mode.value} />
                <span className="text-muted-foreground flex-1 text-[13px]">{mode.hint}</span>
                {mode.value === props.environment && (
                  <CheckIcon aria-label="Current" className="size-4" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          {props.onHelp && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={props.onHelp}
                className="text-muted-foreground text-[13px]"
              >
                <BookOpenIcon className="size-4" />
                How test mode works
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {dialog}
    </>
  )
}

/**
 * "Test mode · You're viewing test data" above the page while in test mode, with Switch to live
 * (after the same confirmation)
 * .
 */
export function EnvironmentBar(
  props: Pick<EnvironmentMenuProps, "environment" | "onEnvironmentChange" | "className"> & {
    rows?: readonly EnvironmentRow[]
  },
) {
  return <GoLiveBar {...props} askAgain={ASK_AGAIN} />
}

/** Shown in test mode while there is no test data yet: sample data or a first request. */
export function SandboxEmpty({
  onAddSampleData,
  onViewTestKeys,
  request = `curl https://api.example.com/v1/users \\\n  -H "Authorization: Bearer $EXAMPLE_API_KEY"`,
  className,
}: {
  /** Fills the sandbox on your backend; the page reloads its data after. */
  onAddSampleData: () => ApiResult
  /** Opens your test keys. Left out: no button. */
  onViewTestKeys?: () => void
  /** A first request to try with a test key (shell). */
  request?: string
  className?: string
}) {
  const { pending, error, run } = useApiAction()

  return (
    <section
      className={cn(
        "grid justify-items-center gap-4 rounded-xl border border-dashed border-amber-700/35 px-6 py-10 text-center dark:border-amber-400/35",
        className,
      )}
    >
      <SandboxBucketTonalArt />
      <div className="grid max-w-[25rem] gap-1">
        <h3 className="text-lg font-semibold">No test data yet</h3>
        <p className="text-muted-foreground text-sm">
          Fill the sandbox with sample users and invoices, or send a request with a test key. Live
          data is never touched.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" disabled={pending} onClick={() => void run(onAddSampleData)}>
          <DatabaseIcon className="size-4" />
          {pending ? "Adding…" : "Add sample data"}
        </Button>
        {onViewTestKeys && (
          <Button type="button" variant="outline" onClick={onViewTestKeys}>
            <KeyRoundIcon className="size-4" />
            View test keys
          </Button>
        )}
      </div>
      <ErrorText error={error} />
      <CodeBlock
        code={request}
        language="shell"
        label="First request"
        className="w-full min-w-0 text-left"
      />
    </section>
  )
}
