"use client"

import { useState, type ComponentProps, type ReactNode } from "react"
import { toast } from "sonner"

import { Shimmer } from "@/components/ai-elements/shimmer"
import { Source, Sources, SourcesContent, SourcesTrigger } from "@/components/ai-elements/sources"
import { TaskItem } from "@/components/ai-elements/task"
import { CircleCheckIcon, ClockIcon, CircleSlashIcon, CopyIcon, BanIcon, ChartColumnIcon, DatabaseIcon, FileIcon, BookOpenIcon, ChevronDownIcon } from "lucide-react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Progress } from "@/components/ui/progress"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

import { isAiError } from "../ai-kit/ai-error"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import {
  decide,
  doneCount,
  isLive,
  rerun,
  timeNow,
  type AgentRun,
  type RunSource,
  type RunStatus,
  type RunStep,
} from "./run"

// Copyright (c) 2026 AuthUI · shared file 694921f0 · MIT License · https://authui.pro/license

/** A value that is controlled when its prop is given, else kept here. */
export function useControllable<T>(
  value: T | undefined,
  initial: T,
  onChange?: (value: T) => void,
) {
  const [own, setOwn] = useState(initial)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}

/**
 * shadcn/ui's sonner `Toaster`, for the run's toasts (stopped, denied, new run started): mount it
 * once in your layout (or your own `<Toaster />` if you already have one; one per app).
 */
export function RunToaster(props: ComponentProps<typeof Toaster>) {
  return <Toaster {...props} />
}

/** Which confirmation is open: Stop this run?, Run again?, or none. */
export type RunConfirm = "stop" | "run-again" | null

/** What every run block takes: the run, the open confirmation, your backend's actions. */
export interface RunFlowProps {
  /** The run (controlled: pass your backend's updates); leave out to let the block keep it. */
  run?: AgentRun
  defaultRun: AgentRun
  onRunChange?: (run: AgentRun) => void
  /** The open confirmation (controlled); leave out to let the block keep it. */
  confirm?: RunConfirm
  defaultConfirm?: RunConfirm
  onConfirmChange?: (confirm: RunConfirm) => void
  /** Stops the run. Return an `AiError` (or throw) to keep it running, with the error. */
  onStop: (run: AgentRun) => AiResult
  /**
   * Starts the run again. Resolve with the new run (else the block starts a copy of the plan).
   * Without it, no Run again.
   */
  onRunAgain?: (run: AgentRun) => AiResult<AgentRun | void>
  /** Closes the block (×, Close, Done). Without it, those buttons don't show. */
  onClose?: () => void
  /** Opens where the result went ("Open in #growth"). Without it, no such button. */
  onOpenTarget?: (run: AgentRun) => void
  /** Who is deciding, for "Approved by Jordan Doe · 10:43"; default "You". */
  viewerName?: string
  /** The time of a decision, as shown ("10:43"); default now, 24-hour. */
  formatTime?: () => string
  /** Whether a running step shimmers; default true (false for a still picture). */
  animate?: boolean
  className?: string
}

/** The run's state and the actions every variant shares (approve, deny, stop, run again). */
export function useRunFlow(
  props: RunFlowProps & {
    onApprove?: (run: AgentRun, options: { always: boolean }) => AiResult
    onDeny?: (run: AgentRun) => AiResult
  },
) {
  const [run, setRun] = useControllable(props.run, props.defaultRun, props.onRunChange)
  const [confirm, setConfirm] = useControllable(
    props.confirm,
    props.defaultConfirm ?? null,
    props.onConfirmChange,
  )
  const decision = () => ({
    by: props.viewerName ?? "You",
    at: (props.formatTime ?? timeNow)(),
  })
  const approveAction = useAiAction()
  const stopAction = useAiAction()
  const againAction = useAiAction()

  async function approve(always: boolean) {
    const onApprove = props.onApprove
    if (!onApprove || !(await approveAction.run(() => onApprove(run, { always })))) return
    setRun(decide(run, "completed", decision()))
    if (always && run.approval)
      toast(`${run.approval.tool}: Always allow`, {
        description: "You can change this later in Connectors.",
      })
  }

  async function deny() {
    const onDeny = props.onDeny
    if (!onDeny || !(await approveAction.run(() => onDeny(run)))) return
    setRun(decide(run, "denied", decision()))
    if (run.approval) toast(`Denied ${run.approval.tool}`)
  }

  async function stop() {
    if (!(await stopAction.run(() => props.onStop(run)))) return
    setRun(decide(run, "stopped", decision()))
    setConfirm(null)
    toast("Run stopped")
  }

  async function again() {
    const onRunAgain = props.onRunAgain
    if (!onRunAgain) return
    let next: AgentRun | undefined
    const ok = await againAction.run(async () => {
      const result = await onRunAgain(run)
      if (isAiError(result)) return result
      next = result ?? undefined
    })
    if (!ok) return
    const started = next ?? rerun(run, run.id, (props.formatTime ?? timeNow)())
    setRun(started)
    setConfirm(null)
    toast(`New run started · ${started.id}`)
  }

  return {
    run,
    setRun,
    confirm,
    setConfirm,
    approveAction,
    stopAction,
    againAction,
    approve,
    deny,
    stop,
    again,
  }
}

export type RunFlow = ReturnType<typeof useRunFlow>

/** AI Elements `ToolHeader` on one line: the title truncates, the status badge keeps its width. */
export const TOOL_HEADER =
  "gap-2 [&>div]:min-w-0 [&>div>span:not([data-slot=badge])]:truncate [&_[data-slot=badge]]:shrink-0"

/** `query_database` as an inline code chip. */
export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="bg-muted rounded px-1 py-0.5 font-mono text-[0.85em] font-medium">
      {children}
    </code>
  )
}

/** A step's mark: check (done), clock (waiting), circle (pending, running), slash (skipped). */
export function StepMark({ status, className }: { status: RunStep["status"]; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-full [&_svg]:size-4",
        status === "done" && "text-emerald-600 dark:text-emerald-400",
        status === "waiting" && "text-amber-600 dark:text-amber-400",
        (status === "pending" || status === "running") && "border-border border",
        status === "running" && "border-blue-500 border-t-transparent motion-safe:animate-spin",
        status === "skipped" && "text-muted-foreground",
        className,
      )}
    >
      {status === "done" && (
        <CircleCheckIcon />
      )}
      {status === "waiting" && (
        <ClockIcon />
      )}
      {status === "skipped" && (
        <CircleSlashIcon />
      )}
    </span>
  )
}

/** "Query `invoices`". */
export function StepTitle({ step, done = false }: { step: RunStep; done?: boolean }) {
  if (done && step.doneTitle) return <>{step.doneTitle}</>
  return (
    <>
      {step.title}
      {step.code && (
        <>
          {" "}
          <Code>{step.code}</Code>
        </>
      )}
    </>
  )
}

/**
 * The plan's steps as AI Elements task items: mark, title (shimmering while it runs), a
 * "Needs approval" badge, "· skipped" / "· not run", and the duration.
 */
export function StepList({
  steps,
  durations,
  ended,
  animate = true,
}: {
  steps: readonly RunStep[]
  /** Whether a running step shimmers. */
  animate?: boolean
  /** Whether each step's time shows (the `durations` switch). */
  durations: boolean
  /** "skipped" (a denied tool) or "not run" (a stopped run) for steps that didn't run. */
  ended?: "skipped" | "not run"
}) {
  return (
    <div className="grid gap-2">
      {steps.map((step) => (
        <TaskItem
          key={step.id}
          className={cn(
            "flex items-center gap-2.5",
            (step.status === "waiting" || step.status === "running") && "text-foreground",
          )}
        >
          <StepMark status={step.status} />
          <span className="min-w-0 flex-1">
            {step.status === "running" && animate ? (
              <Shimmer as="span" duration={1.5}>
                {step.code ? `${step.title} ${step.code}` : step.title}
              </Shimmer>
            ) : (
              <StepTitle step={step} />
            )}
            {step.status === "skipped" && ended && ` · ${ended}`}
          </span>
          {step.status === "waiting" && (
            <Badge className="bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
              Needs approval
            </Badge>
          )}
          {durations && step.duration && step.status !== "waiting" && step.status !== "skipped" && (
            <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
              {step.duration}
            </span>
          )}
        </TaskItem>
      ))}
    </div>
  )
}

const STATUS: Record<RunStatus, { label: string; dot: string }> = {
  running: { label: "Running", dot: "bg-blue-500" },
  waiting: { label: "Waiting for approval", dot: "bg-amber-500" },
  completed: { label: "Completed", dot: "bg-emerald-500" },
  denied: { label: "Ended", dot: "bg-muted-foreground" },
  stopped: { label: "Stopped", dot: "bg-muted-foreground" },
}

/** The run's status as a badge with a dot. */
export function RunStatusBadge({ status, className }: { status: RunStatus; className?: string }) {
  const { label, dot } = STATUS[status]
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-medium", className)}>
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", dot)} />
      {label}
    </Badge>
  )
}

/** "run_7Hk2P · 10:42:03 · Jordan Doe · atlas-1". */
export function RunMeta({ run }: { run: AgentRun }) {
  return (
    <p className="text-muted-foreground m-0 flex flex-wrap items-center gap-x-1.5 text-[13px]">
      <code className="text-foreground font-mono">{run.id}</code>
      <span aria-hidden="true">·</span>
      <span>
        {run.startedAt} · {run.startedBy}
      </span>
      <span aria-hidden="true">·</span>
      <code className="text-foreground font-mono">{run.model}</code>
    </p>
  )
}

/** "3 of 4 steps · waiting for approval" and a meter. */
export function RunProgress({ run, note }: { run: AgentRun; note?: string }) {
  const done = doneCount(run)
  return (
    <div className="grid gap-2">
      <span className="text-muted-foreground text-[13px]">
        {done} of {run.steps.length} steps
        {note ? ` · ${note}` : run.status === "waiting" ? " · waiting for approval" : ""}
      </span>
      <Progress value={Math.max(4, (done / Math.max(1, run.steps.length)) * 100)} className="h-2" />
    </div>
  )
}

/** "Draft from this run · not posted", the text and Copy draft. */
export function DraftPopover({ draft }: { draft: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost">
          View draft
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="grid w-80 gap-2 text-sm">
        <p className="text-muted-foreground m-0 text-xs">Draft from this run · not posted</p>
        <p className="m-0">“{draft}”</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="justify-self-start"
          onClick={() => {
            void navigator.clipboard.writeText(draft).then(() => {
              setOpen(false)
              toast("Draft copied")
            })
          }}
        >
          <CopyIcon />
          Copy draft
        </Button>
      </PopoverContent>
    </Popover>
  )
}

/** "Stop this run?": what stays done and what won't run. `art` = a picture above the title. */
export function StopRunDialog({ flow, art }: { flow: RunFlow; art?: ReactNode }) {
  const { run } = flow
  const done = doneCount(run)
  const current = run.steps.find((s) => s.status === "running")
  return (
    <AlertDialog
      open={flow.confirm === "stop" && isLive(run)}
      onOpenChange={(open) => flow.setConfirm(open ? "stop" : null)}
    >
      <AlertDialogContent className="sm:max-w-md">
        {art}
        <AlertDialogHeader>
          <AlertDialogTitle>Stop this run?</AlertDialogTitle>
          <AlertDialogDescription>
            {done > 0
              ? `The ${String(done)} finished ${done === 1 ? "step stays" : "steps stay"} done. `
              : current
                ? `${run.id} is still on “${current.code ? `${current.title} ${current.code}` : current.title}”. `
                : ""}
            {run.approval
              ? `${run.approval.tool} won't run, so nothing is posted to ${run.approval.target}.`
              : "No other step will run."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ErrorText error={flow.stopAction.error} />
        <AlertDialogFooter>
          <AlertDialogCancel>Keep running</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={flow.stopAction.pending}
            onClick={() => void flow.stop()}
          >
            Stop run
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** "Run again?": the model, what it costs and that risky tools ask again. */
export function RunAgainDialog({ flow }: { flow: RunFlow }) {
  const { run } = flow
  return (
    <Dialog
      open={flow.confirm === "run-again"}
      onOpenChange={(open) => flow.setConfirm(open ? "run-again" : null)}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Run again?</DialogTitle>
          <DialogDescription>
            Starts a new run of “{run.title}” on <Code>{run.model}</Code>.
            {run.cost && ` It uses ${run.cost}.`}
            {run.approval && (
              <>
                {" "}
                <Code>{run.approval.tool}</Code> asks for approval again.
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        <ErrorText error={flow.againAction.error} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => flow.setConfirm(null)}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={flow.againAction.pending}
            onClick={() => void flow.again()}
          >
            Start run
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** "Denied by Jordan Doe · 10:43" (muted, with a ban mark). */
function DecisionLine({ verb, run }: { verb: string; run: AgentRun }) {
  if (!run.decision) return null
  return (
    <p className="text-muted-foreground m-0 flex items-center gap-2 text-[13px] [&_svg]:size-3.5">
      <BanIcon />
      {verb} by {run.decision.by} · {run.decision.at}
    </p>
  )
}

/**
 * A run that isn't waiting on anyone: a new run in progress (Stop run…), or one that ended
 * (denied, stopped) with View draft, Close and Run again…. `bare` drops the card's border (inside
 * a sheet). `cancel` shows Stop run… while it runs.
 */
export function RunStateCard({
  flow,
  props,
  durations,
  cancel,
  bare = false,
}: {
  flow: RunFlow
  props: RunFlowProps
  durations: boolean
  cancel: boolean
  bare?: boolean
}) {
  const { run } = flow
  const live = isLive(run)
  const done = doneCount(run)
  const target = run.approval?.target
  const description =
    run.status === "denied"
      ? run.approval
        ? `${run.approval.tool} didn't run, so nothing was posted. The draft stays in this run.`
        : "The run ended before its last step."
      : run.status === "stopped" && run.decision
        ? done > 0
          ? `Stopped by ${run.decision.by} at ${run.decision.at}. The ${String(done)} finished ${done === 1 ? "step stays" : "steps stay"} done.`
          : `${run.id} stopped by ${run.decision.by} at ${run.decision.at}.${target ? ` Nothing was posted to ${target}.` : ""}`
        : null
  return (
    <section
      className={cn(
        "grid gap-4",
        !bare && "bg-card text-card-foreground rounded-xl border p-5 shadow-xs",
        props.className,
      )}
    >
      <header className="grid justify-items-start gap-1.5">
        <RunStatusBadge status={run.status} />
        <h3 className="m-0 text-base font-semibold">{run.title}</h3>
        {live ? (
          <RunMeta run={run} />
        ) : (
          description && <p className="text-muted-foreground m-0 text-sm">{description}</p>
        )}
      </header>
      {live && <RunProgress run={run} />}
      <StepList
        steps={run.steps}
        durations={durations}
        ended={run.status === "denied" ? "skipped" : "not run"}
        animate={props.animate}
      />
      {run.status === "denied" && <DecisionLine verb="Denied" run={run} />}
      {run.status === "stopped" && <DecisionLine verb="Stopped" run={run} />}
      <footer className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        {live && cancel && (
          <Button
            type="button"
            variant="outline"
            className="mr-auto text-red-700 hover:bg-red-500/10 hover:text-red-700 dark:text-red-400 dark:hover:text-red-400"
            onClick={() => flow.setConfirm("stop")}
          >
            Stop run…
          </Button>
        )}
        {!live && run.draft && (
          <span className="mr-auto">
            <DraftPopover draft={run.draft} />
          </span>
        )}
        {props.onClose && (
          <Button type="button" variant="outline" onClick={props.onClose}>
            Close
          </Button>
        )}
        {!live && props.onRunAgain && (
          <Button type="button" onClick={() => flow.setConfirm("run-again")}>
            Run again…
          </Button>
        )}
      </footer>
    </section>
  )
}

/** A source's icon: a chart (analytics), a page (file), a table. */
function SourceIcon({ kind }: { kind: RunSource["kind"] }) {
  if (kind === "analytics")
    return (
      <ChartColumnIcon />
    )
  if (kind === "table")
    return (
      <DatabaseIcon />
    )
  return (
    <FileIcon />
  )
}

/**
 * "Used 3 sources" (AI Elements `Sources`): opens to the list of what the agent read, each with
 * what it is. `summary` = a short list after the count ("dashboard, handbook.pdf…").
 */
export function RunSources({
  sources,
  summary,
}: {
  sources: readonly RunSource[]
  summary?: string
}) {
  return (
    <Sources className="text-muted-foreground mb-0 text-sm">
      <SourcesTrigger
        count={sources.length}
        className="group hover:text-foreground w-full text-left [&_svg]:size-4 [&_svg]:shrink-0"
      >
        <BookOpenIcon />
        <span className="text-foreground">Used {sources.length} sources</span>
        {summary && <span className="min-w-0 flex-1 truncate">{summary}</span>}
        <span className="ml-auto transition-transform group-data-[state=open]:rotate-180">
          <ChevronDownIcon />
        </span>
      </SourcesTrigger>
      <SourcesContent className="mt-2 ml-2 w-auto gap-2.5 border-l-2 pl-4">
        {sources.map((source) => (
          <Source
            key={source.id}
            href={source.href}
            className="text-foreground flex items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0"
          >
            <span className="text-muted-foreground">
              <SourceIcon kind={source.kind} />
            </span>
            <span className="min-w-0 flex-1 truncate">{source.title}</span>
            <span className="text-muted-foreground shrink-0 text-[13px]">{source.description}</span>
          </Source>
        ))}
      </SourcesContent>
    </Sources>
  )
}
