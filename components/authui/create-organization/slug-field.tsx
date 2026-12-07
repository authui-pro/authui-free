import { CheckIcon, Loader2Icon, CircleCheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import type { SlugState } from "./create-organization-data"

// Copyright (c) 2026 AuthUI · shared file 4a32048b · MIT License · https://authui.pro/license

/**
 * "URL": the fixed prefix (app.example.com/) and the URL name in one input, a spinner or check at
 * the end, and the state under it ("example-inc is available", "example is taken" with free
 * names to pick when `onPick` is given, "settings is reserved", the format rule).
 */
export function SlugField({
  id,
  prefix,
  value,
  onChange,
  state,
  onPick,
  disabled = false,
}: {
  id: string
  /** "app.example.com/". */
  prefix: string
  value: string
  onChange: (value: string) => void
  state: SlugState
  /** Picks a suggested name; without it no suggestions show. */
  onPick?: (slug: string) => void
  disabled?: boolean
}) {
  const bad = state.status === "taken" || state.status === "reserved" || state.status === "invalid"
  const message =
    state.status === "checking"
      ? "Checking…"
      : state.status === "available"
        ? `${value} is available`
        : state.status === "taken"
          ? `${value} is taken`
          : state.status === "reserved"
            ? `${value} is reserved`
            : state.status === "invalid"
              ? "Use lowercase letters, numbers and hyphens."
              : null
  const suggestions = state.status === "taken" && onPick ? (state.suggestions ?? []) : []
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        URL
      </label>
      <div
        className={cn(
          "border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 flex h-9 min-w-0 overflow-hidden rounded-md border shadow-xs transition-[color,box-shadow] focus-within:ring-3",
          bad &&
            "border-destructive ring-destructive/20 dark:ring-destructive/40 focus-within:border-destructive focus-within:ring-destructive/20 ring-3",
          disabled && "opacity-50",
        )}
      >
        <span className="bg-muted text-muted-foreground border-input flex flex-none items-center border-r px-3 font-mono text-[13px] whitespace-nowrap max-sm:max-w-[45%] max-sm:overflow-hidden max-sm:text-ellipsis">
          {prefix}
        </span>
        <input
          id={id}
          value={value}
          disabled={disabled}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={bad || undefined}
          aria-describedby={message ? `${id}-state` : undefined}
          className="min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] outline-none disabled:cursor-not-allowed"
          onChange={(event) => onChange(event.target.value)}
        />
        {(state.status === "checking" || state.status === "available") && (
          <span
            aria-hidden="true"
            className={cn(
              "flex flex-none items-center pr-3 [&_svg]:size-4",
              state.status === "available"
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-muted-foreground",
            )}
          >
            {state.status === "available" ? (
              <CheckIcon />
            ) : (
              <Loader2Icon className="animate-spin" />
            )}
          </span>
        )}
      </div>
      {message && (
        <p
          id={`${id}-state`}
          role={bad ? "alert" : "status"}
          className={cn(
            "m-0 flex items-center gap-1.5 text-[13px] [&_svg]:size-3.5 [&_svg]:flex-none",
            state.status === "available"
              ? "text-emerald-700 dark:text-emerald-400"
              : bad
                ? "text-destructive"
                : "text-muted-foreground",
          )}
        >
          {state.status === "available" && (
            <CircleCheckIcon />
          )}
          {message}
        </p>
      )}
      {suggestions.length > 0 && (
        <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-[13px]">
          <span>Available:</span>
          {suggestions.map((slug) => (
            <button
              key={slug}
              type="button"
              disabled={disabled}
              className="border-input bg-background text-foreground hover:bg-muted focus-visible:ring-ring/50 inline-flex h-7 items-center rounded-full border px-2.5 font-mono text-xs font-medium outline-none focus-visible:ring-3 dark:bg-transparent"
              onClick={() => onPick?.(slug)}
            >
              {slug}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
