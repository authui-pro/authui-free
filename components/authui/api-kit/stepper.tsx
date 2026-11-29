import type { ReactNode } from "react"

import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { TONE_SOFT } from "./tones"

// Copyright (c) 2026 AuthUI · shared file 894315a0 · MIT License · https://authui.pro/license

/** Where a step stands: finished, the one in progress, or still ahead. */
export type StepState = "done" | "current" | "todo"

/** A step's mark: a 20px circle with its number; a finished step shows a green check. */
export function StepMark({
  state,
  number,
  className,
}: {
  state: StepState
  number: number
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-5 flex-none place-items-center rounded-full border text-xs font-medium tabular-nums",
        state === "done" && cn("border-transparent", TONE_SOFT.ok),
        state === "current" && "bg-primary text-primary-foreground border-transparent",
        state === "todo" && "border-input bg-card text-muted-foreground",
        className,
      )}
    >
      {state === "done" ? (
        <CheckIcon className="size-3" />
      ) : (
        number
      )}
    </span>
  )
}

/**
 * Progress through a few steps: a caption "Step 2 of 3 · First request" (with something on the
 * right, e.g. the Test badge; `mark` adds the named step's numbered circle before it), one bar
 * per step (`filled` of them on), then optionally every step's label with its mark. `caption`
 * "above" (default) puts the caption over the bars; "below" puts it under them, the compact look
 * of a dialog flow. The current step is announced with `aria-current` in the labels row.
 */
export function Stepper({
  steps,
  shown,
  filled,
  aside,
  labels = false,
  mark = false,
  caption = "above",
  className,
}: {
  /** Every step, in order, with its state. */
  steps: readonly { label: string; state: StepState }[]
  /** The step the caption names (0-based). */
  shown: number
  /** How many bars are on. */
  filled: number
  /** Right side of the caption row. */
  aside?: ReactNode
  /** A row of every step's label under the bars. */
  labels?: boolean
  /** The named step's number in a circle before the caption. */
  mark?: boolean
  caption?: "above" | "below"
  className?: string
}) {
  const named = steps[shown]
  const below = caption === "below"
  const text = (
    <span>
      <span className="text-foreground font-medium">
        Step {shown + 1} of {steps.length}
      </span>
      {named && <> · {named.label}</>}
    </span>
  )
  const captionRow = (
    <div
      className={cn(
        "text-muted-foreground flex items-center justify-between gap-3 text-[13px]",
        !below && "min-h-[22px]",
      )}
    >
      {mark ? (
        <span className="flex min-w-0 items-center gap-2">
          <StepMark state="current" number={shown + 1} className="font-semibold" />
          {text}
        </span>
      ) : (
        text
      )}
      {aside}
    </div>
  )
  return (
    <div className={cn("grid", below ? "gap-2" : "gap-3", className)}>
      {!below && captionRow}
      <div className={cn("flex", below ? "gap-1.5" : "gap-1")} aria-hidden="true">
        {steps.map((step, index) => (
          <span
            key={step.label}
            className={cn(
              "h-1 flex-1 rounded-full",
              index < filled ? "bg-primary" : "bg-muted ring-border ring-1 ring-inset",
            )}
          />
        ))}
      </div>
      {below && captionRow}
      {labels && (
        <ol
          className="text-muted-foreground grid gap-1 text-[13px]"
          style={{ gridTemplateColumns: `repeat(${String(steps.length)}, minmax(0, 1fr))` }}
        >
          {steps.map((step, index) => (
            <li
              key={step.label}
              aria-current={step.state === "current" ? "step" : undefined}
              className={cn(
                "flex min-w-0 items-center gap-2",
                step.state !== "todo" && "text-foreground",
                step.state === "current" && "font-medium",
              )}
            >
              <StepMark state={step.state} number={index + 1} />
              <span className={cn("truncate", step.state !== "current" && "max-sm:sr-only")}>
                {step.label}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

/** Steps from their labels for a linear flow: before `current` done, then current, then todo. */
export function linearSteps(
  labels: readonly string[],
  current: number,
): { label: string; state: StepState }[] {
  return labels.map((label, index) => ({
    label,
    state: index < current ? "done" : index === current ? "current" : "todo",
  }))
}
