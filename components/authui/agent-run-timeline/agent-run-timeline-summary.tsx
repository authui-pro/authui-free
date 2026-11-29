"use client"

import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtStep,
} from "@/components/ai-elements/chain-of-thought"
import { ShieldCheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

import { StepsFlagInkArt } from "../illustrations/steps-flag-ink-art"
import { doneCount } from "./run"
import {
  Code,
  RunAgainDialog,
  RunSources,
  RunStateCard,
  RunStatusBadge,
  StepTitle,
  StopRunDialog,
  useRunFlow,
  type RunFlowProps,
} from "./run-states"

// Copyright (c) 2026 AuthUI · agent-run-timeline-summary 1.0.0 · MIT License · https://authui.pro/license

export { RunToaster } from "./run-states"
export type { AgentRun, RunStatus } from "./run"
export type { RunConfirm } from "./run-states"

export interface AgentRunTimelineSummaryProps extends RunFlowProps {
  /** The card's title; default the approval's result ("Report posted to #growth") or the run's. */
  headline?: string
  /** The line under it; default "Review what the agent did below." */
  description?: string
}

/**
 * A finished run's summary card with an ink picture: steps
 * , duration
 * and tokens
 * , the step trace (AI Elements `ChainOfThought`)
 * , the sources it read
 * , who approved the risky tool
 * . Run again… asks first, then shows the new run live (Stop run… asks first too).
 */
export function AgentRunTimelineSummary(props: AgentRunTimelineSummaryProps) {
  const { headline, description = "Review what the agent did below.", className } = props
  const flow = useRunFlow(props)
  const { run } = flow

  if (run.status !== "completed")
    return (
      <div className={cn("w-full max-w-lg", className)}>
        <RunStateCard
          flow={flow}
          props={{ ...props, className: undefined }}
          durations
          cancel
        />
        <StopRunDialog flow={flow} />
        <RunAgainDialog flow={flow} />
      </div>
    )

  const stats = [
    { label: "Steps", value: `${String(doneCount(run))} of ${String(run.steps.length)}` },
    ...(run.duration ? [{ label: "Duration", value: run.duration }] : []),
    ...(run.tokens ? [{ label: "Tokens", value: run.tokens }] : []),
  ]

  return (
    <Card className={cn("w-full max-w-lg", className)}>
      <CardHeader className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center">
        <div className="grid min-w-0 flex-1 justify-items-start gap-1.5">
          <RunStatusBadge status={run.status} />
          <CardTitle className="text-base">
            {headline ?? run.approval?.doneTitle ?? run.title}
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <StepsFlagInkArt className="w-26 shrink-0 sm:w-22 [&_svg]:h-auto [&_svg]:w-full" />
      </CardHeader>
      <CardContent className="grid gap-4">
        <dl
          className="m-0 grid divide-x rounded-lg border"
          style={{ gridTemplateColumns: `repeat(${String(stats.length)}, minmax(0, 1fr))` }}
        >
          {stats.map((stat) => (
            <div key={stat.label} className="grid gap-1 px-4 py-3">
              <dt className="text-muted-foreground text-xs">{stat.label}</dt>
              <dd className="m-0 text-base font-semibold tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
        <ChainOfThought defaultOpen className="max-w-none space-y-0">
          <ChainOfThoughtHeader>{`Ran ${String(run.steps.length)} steps`}</ChainOfThoughtHeader>
          <ChainOfThoughtContent className="mt-3 ml-2 space-y-2.5 border-l-2 pl-4">
            {run.steps.map((step) => (
              <ChainOfThoughtStep
                key={step.id}
                className="text-foreground [&>div:first-child]:hidden"
                label={
                  <span className="flex items-center justify-between gap-3">
                    <span>
                      <StepTitle step={step} done />
                    </span>
                    {step.duration && (
                      <span className="text-muted-foreground text-xs tabular-nums">
                        {step.duration}
                      </span>
                    )}
                  </span>
                }
              />
            ))}
          </ChainOfThoughtContent>
        </ChainOfThought>
        {run.sources && run.sources.length > 0 && (
          <RunSources sources={run.sources} summary={run.sources.map((s) => s.title).join(", ")} />
        )}
        {run.approval && run.decision && (
          <p className="text-muted-foreground m-0 flex items-center gap-2 text-[13px] [&_svg]:size-3.5 [&_svg]:shrink-0">
            <ShieldCheckIcon />
            <span>
              <Code>{run.approval.tool}</Code> approved by {run.decision.by} · {run.decision.at}
            </span>
          </p>
        )}
      </CardContent>
      {(props.onOpenTarget || props.onRunAgain) && (
        <CardFooter className="justify-end gap-2 border-t">
          {props.onOpenTarget && run.approval && (
            <Button type="button" variant="outline" onClick={() => props.onOpenTarget?.(run)}>
              Open in {run.approval.target}
            </Button>
          )}
          {props.onRunAgain && (
            <Button type="button" onClick={() => flow.setConfirm("run-again")}>
              Run again…
            </Button>
          )}
        </CardFooter>
      )}
      <RunAgainDialog flow={flow} />
    </Card>
  )
}
