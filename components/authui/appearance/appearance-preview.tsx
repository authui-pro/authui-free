import { useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

import type { Density, ThemeChoice } from "./appearance-options"

// Copyright (c) 2026 AuthUI · appearance 1.0.0 · MIT License · https://authui.pro/license

const QUERY = "(prefers-color-scheme: dark)"

/** Whether the device prefers dark (false on the server). */
export function usePrefersDark(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(QUERY)
      media.addEventListener("change", onChange)
      return () => media.removeEventListener("change", onChange)
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}

/** Colours of the preview per theme: literal, so it shows the chosen theme on any page. */
const PALETTE = {
  light: {
    frame: "bg-white text-zinc-950 ring-zinc-950/10",
    muted: "text-zinc-500",
    tab: "bg-zinc-100 text-zinc-950",
    line: "border-zinc-100",
    avatar: "bg-zinc-100 text-zinc-700",
  },
  dark: {
    frame: "bg-zinc-950 text-zinc-50 ring-white/10",
    muted: "text-zinc-400",
    tab: "bg-zinc-800 text-zinc-50",
    line: "border-zinc-800",
    avatar: "bg-zinc-800 text-zinc-200",
  },
}

const ROWS = [
  { who: "JD", title: "Weekly report", note: "Jordan Doe · Draft ready", time: "14:30" },
  { who: "AK", title: "Design review", note: "Comments on v3", time: "12:05" },
  { who: "EA", title: "Invoice #1042", note: "Example App billing", time: "09:12" },
  { who: "MS", title: "Launch plan", note: "Two tasks left", time: "Mon" },
]

/**
 * A mini inbox drawn in a theme, accent, density and corner radius: what the app would look like
 * with them. Decorative (the form beside it says the same in words).
 */
export function AppearancePreview({
  theme,
  accent,
  density,
  radius,
  className,
}: {
  theme: ThemeChoice
  accent: string
  density: Density
  radius: number
  className?: string
}) {
  const prefersDark = usePrefersDark()
  const p = PALETTE[theme === "system" ? (prefersDark ? "dark" : "light") : theme]
  const compact = density === "compact"
  return (
    <div
      aria-hidden="true"
      className={cn("overflow-hidden text-xs shadow-sm ring-1 select-none", p.frame, className)}
      style={{ borderRadius: radius + 4 }}
    >
      <div className="flex items-center justify-between px-3 pt-3 pb-2">
        <span className="text-sm font-semibold">Inbox</span>
        <span
          className="px-2 py-1 font-medium text-white"
          style={{ backgroundColor: accent, borderRadius: radius }}
        >
          + New
        </span>
      </div>
      <div className="flex gap-1 px-3 pb-2">
        {["All", "Unread", "Mentions"].map((tab, index) => (
          <span
            key={tab}
            className={cn("px-2 py-0.5", index === 0 ? p.tab : p.muted)}
            style={{ borderRadius: radius }}
          >
            {tab}
          </span>
        ))}
      </div>
      {ROWS.map((row, index) => (
        <div
          key={row.title}
          className={cn(
            "flex items-center gap-2 border-t px-3",
            p.line,
            compact ? "py-1.5" : "py-2.5",
          )}
          style={
            index === 0
              ? { backgroundColor: `color-mix(in oklab, ${accent} 14%, transparent)` }
              : undefined
          }
        >
          <span
            className={cn(
              "grid flex-none place-items-center text-[10px] font-semibold",
              p.avatar,
              compact ? "size-5" : "size-7",
            )}
            style={{ borderRadius: Math.min(radius, 14) + 2 }}
          >
            {row.who}
          </span>
          <span className="grid min-w-0 flex-1">
            <span className="truncate font-medium">{row.title}</span>
            {!compact && <span className={cn("truncate", p.muted)}>{row.note}</span>}
          </span>
          <span className={p.muted}>{row.time}</span>
        </div>
      ))}
    </div>
  )
}
