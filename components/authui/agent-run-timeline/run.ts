/**
 * Where a run is: running (a step in progress), waiting (a risky tool asks for approval),
 * completed, denied (the tool was denied, the run ended) or stopped.
 */
// Copyright (c) 2026 AuthUI · shared file c27036fe · MIT License · https://authui.pro/license

export type RunStatus = "running" | "waiting" | "completed" | "denied" | "stopped"

/** Where a step is. `skipped` = not run because the run was denied or stopped. */
export type StepStatus = "done" | "running" | "waiting" | "pending" | "skipped"

/** What a step shows under it in the sheet (and which icon it gets in the summary). */
export type StepDetail = "sources" | "tool" | "reasoning" | "approval"

/** One step of the agent's plan: "Query `invoices`" = title "Query", code "invoices". */
export interface RunStep {
  id: string
  title: string
  code?: string
  /** What the summary's trace says once done ("Ran query_database"); default the title. */
  doneTitle?: string
  status: StepStatus
  /** "10:42:03" (the sheet's timeline). */
  startedAt?: string
  /** "6s", or "1m" while waiting. */
  duration?: string
  detail?: StepDetail
}

/** Something the agent read. */
export interface RunSource {
  id: string
  title: string
  /** "Analytics · Nov 21–27". */
  description: string
  kind: "analytics" | "file" | "table"
  /** Opens the source (a new tab). */
  href?: string
}

/** The tool call the run shows (its query, inputs and output). */
export interface RunToolCall {
  name: string
  /** A query to show as code (SQL…). */
  query?: string
  input: Record<string, string>
  /** "3 rows · 182 ms". */
  output: string
}

/** A risky tool that asks before it runs. */
export interface RunApproval {
  /** "post_message". */
  tool: string
  /** "Posts 1 message with the report to #growth in Team chat (32 members)." */
  request: string
  /** What it will post, quoted. */
  quote?: string
  /** Where it goes ("#growth"), for "Report posted to #growth" and "Open in #growth". */
  target: string
  /** "Report posted to #growth". */
  doneTitle: string
  /** "1 message · 32 members". */
  result: string
  /** Whether Always allow is offered (never for destructive tools). Default true. */
  allowAlways?: boolean
}

/** Who approved, denied or stopped the run, and when ("10:43"). */
export interface RunDecision {
  by: string
  at: string
}

/** One run of an agent, as your backend reports it. */
export interface AgentRun {
  /** "run_7Hk2P". */
  id: string
  /** "Prepare weekly growth report". */
  title: string
  /** "atlas-1". */
  model: string
  /** "10:42:03". */
  startedAt: string
  startedBy: string
  status: RunStatus
  steps: RunStep[]
  reasoning?: { duration: string; text: string }
  tool?: RunToolCall
  sources?: RunSource[]
  approval?: RunApproval
  decision?: RunDecision
  /** The draft the run made (View draft). */
  draft?: string
  /** "41s". */
  duration?: string
  /** "2,140". */
  tokens?: string
  /** "12 credits (3 messages on Atlas)": what Run again costs. */
  cost?: string
}

/** Steps done. */
export const doneCount = (run: AgentRun) => run.steps.filter((s) => s.status === "done").length

/** Whether the run is still live (Stop run… shows). */
export const isLive = (run: AgentRun) => run.status === "running" || run.status === "waiting"

/** The time now as "10:43" (24-hour, local). */
export const timeNow = () =>
  new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })

/** The run after an approval, a denial or a stop by `decision`. */
export function decide(
  run: AgentRun,
  status: "completed" | "denied" | "stopped",
  decision: RunDecision,
): AgentRun {
  return {
    ...run,
    status,
    decision,
    steps: run.steps.map((step) =>
      step.status === "done"
        ? step
        : status === "completed"
          ? { ...step, status: "done" }
          : { ...step, status: "skipped" },
    ),
  }
}

/** A fresh run of the same plan: the first step running, the rest pending. */
export function rerun(run: AgentRun, id: string, startedAt: string): AgentRun {
  return {
    ...run,
    id,
    startedAt,
    status: "running",
    decision: undefined,
    steps: run.steps.map((step, index) => ({
      ...step,
      status: index === 0 ? "running" : "pending",
      duration: undefined,
      startedAt: index === 0 ? startedAt : undefined,
    })),
  }
}
