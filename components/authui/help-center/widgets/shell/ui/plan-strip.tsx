"use client"

import { planPromise, supportHours, useHelpCenterWorkspace } from "../../../entities/workspace"
import { zoneName } from "../../../shared/lib/time"

// Copyright (c) 2026 AuthUI · shared file c07ed9a7 · MIT License · https://authui.pro/license

/** The picked workspace's plan: reply time, support hours in the user's zone, urgent cover. */
export function PlanStrip() {
  const { support } = useHelpCenterWorkspace().workspace
  const urgent = support.urgent247 ? " · Urgent 24/7" : ""
  return (
    <section
      aria-label="Support plan"
      className="bg-muted/60 text-foreground/80 border-b px-4 py-1.5 text-center text-xs leading-[18px]"
    >
      <p>
        <b className="text-foreground font-semibold">{support.name}</b>
        <span className="hidden sm:inline">
          {" "}
          · {planPromise(support)}, {supportHours(support)} {zoneName()}
          {urgent}
        </span>
        <span className="sm:hidden">
          {" "}
          · {support.replyShort} replies · {supportHours(support, undefined, { short: true })}
          {urgent}
        </span>
      </p>
    </section>
  )
}
