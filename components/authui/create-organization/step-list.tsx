import type { ReactNode } from "react"

import { CheckIcon } from "lucide-react"
// Copyright (c) 2026 AuthUI · shared file a4da3602 · MIT License · https://authui.pro/license

/** One row of the "is ready" checklist. */
export interface ReadyStep {
  id: string
  title: string
  detail?: ReactNode
  done: boolean
  /** A button at the end (Upload, Verify, Invite) while it isn't done. */
  action?: ReactNode
}

/** The "is ready" checklist: a green check or an empty circle, title over a muted line. */
export function StepList({ steps }: { steps: readonly ReadyStep[] }) {
  return (
    <ul className="m-0 grid list-none divide-y rounded-lg border p-0">
      {steps.map((step) => (
        <li key={step.id} className="flex items-center gap-3 px-4 py-3 text-sm">
          {step.done ? (
            <span className="grid size-5 flex-none place-items-center rounded-full bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 [&_svg]:size-3">
              <CheckIcon />
              <span className="sr-only">Done:</span>
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="ring-input size-5 flex-none rounded-full ring-[1.5px] ring-inset"
            />
          )}
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="font-medium">{step.title}</span>
            {step.detail && (
              <span className="text-muted-foreground text-[13px]">{step.detail}</span>
            )}
          </span>
          {!step.done && step.action}
        </li>
      ))}
    </ul>
  )
}
