import type { ReactNode } from "react"

import { ZapIcon, BellIcon, CalendarIcon } from "lucide-react"
// Copyright (c) 2026 AuthUI · trial-start 1.0.0 · MIT License · https://authui.pro/license

/** One stop of the trial: an icon, a date and what happens. */
export interface TrialStop {
  icon: "start" | "remind" | "end"
  title: ReactNode
  description: ReactNode
}

const ICONS = {
  start: (
    <ZapIcon />
  ),
  remind: (
    <BellIcon />
  ),
  end: (
    <CalendarIcon />
  ),
}

/** Today → the reminder → the end, joined by a line. */
export function TrialTimeline({ stops }: { stops: readonly TrialStop[] }) {
  return (
    <ol className="grid">
      {stops.map((stop, index) => (
        <li key={stop.icon} className="relative flex gap-3 pb-4 last:pb-0">
          {index < stops.length - 1 && (
            <span aria-hidden="true" className="bg-border absolute top-7 bottom-1 left-3 w-px" />
          )}
          <span
            aria-hidden="true"
            className={
              index === 0
                ? "bg-primary text-primary-foreground grid size-6 flex-none place-items-center rounded-full [&_svg]:size-3.5"
                : "bg-muted text-muted-foreground grid size-6 flex-none place-items-center rounded-full [&_svg]:size-3.5"
            }
          >
            {ICONS[stop.icon]}
          </span>
          <div className="grid gap-0.5 text-sm">
            <span className="font-medium">{stop.title}</span>
            <span className="text-muted-foreground">{stop.description}</span>
          </div>
        </li>
      ))}
    </ol>
  )
}
