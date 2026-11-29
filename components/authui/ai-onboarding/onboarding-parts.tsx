"use client"

import { useId, useState, type ReactNode } from "react"

import { BookOpenIcon, SearchIcon, PencilIcon, ChartColumnIcon, ShieldCheckIcon, EyeIcon, LockIcon, ArrowRightIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import type { Capability, CapabilityIcon } from "./onboarding"

// Copyright (c) 2026 AuthUI · shared file 7a285510 · MIT License · https://authui.pro/license

function CapabilityGlyph({ icon }: { icon: CapabilityIcon }) {
  switch (icon) {
    case "docs":
      return (
        <BookOpenIcon />
      )
    case "search":
      return (
        <SearchIcon />
      )
    case "write":
      return (
        <PencilIcon />
      )
    case "files":
      return (
        <ChartColumnIcon />
      )
    case "approve":
      return (
        <ShieldCheckIcon />
      )
    case "eye":
      return (
        <EyeIcon />
      )
    default:
      return (
        <LockIcon />
      )
  }
}

/** Rows of what the assistant does: an icon tile, a title and an optional muted line. */
export function CapabilityRows({
  items,
  className,
}: {
  items: readonly Capability[]
  className?: string
}) {
  return (
    <ul className={cn("m-0 grid list-none gap-3 p-0", className)}>
      {items.map((item) => (
        <li key={item.title} className="flex items-start gap-3 text-left">
          <span
            aria-hidden="true"
            className="bg-muted text-foreground grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4"
          >
            <CapabilityGlyph icon={item.icon} />
          </span>
          <span
            className={cn("grid gap-0.5 text-sm font-medium", !item.description && "self-center")}
          >
            {item.title}
            {item.description && (
              <span className="text-muted-foreground text-[13px] font-normal">
                {item.description}
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  )
}

export interface AiSettingsPopoverProps {
  /** The button that opens it (rendered with `PopoverTrigger asChild`). */
  children: ReactNode
  defaultOpen?: boolean
  /** Whether example prompts show in an empty chat. */
  showSuggestions: boolean
  /** Saves “Show suggestions”. Without it, no switch. */
  onShowSuggestionsChange?: (show: boolean) => AiResult
  /** An admin's setting to state, e.g. “Training is off · set by Sam Lee”. */
  trainingNote?: string
  /** Where “All AI settings” goes. Without it, no link. */
  settingsHref?: string
  align?: "start" | "center" | "end"
}

/** A small “AI settings” popover: Show suggestions, the training note, a link to all settings. */
export function AiSettingsPopover({
  children,
  defaultOpen = false,
  showSuggestions,
  onShowSuggestionsChange,
  trainingNote,
  settingsHref,
  align = "end",
}: AiSettingsPopoverProps) {
  const id = useId()
  const [open, setOpen] = useState(defaultOpen)
  const save = useAiAction()

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align={align} className="grid w-80 gap-3">
        <p className="m-0 text-sm font-medium">AI settings</p>
        {onShowSuggestionsChange && (
          <div className="flex items-start gap-3">
            <label
              htmlFor={`${id}-suggestions`}
              className="grid flex-1 gap-0.5 text-sm font-medium"
            >
              Show suggestions
              <span className="text-muted-foreground text-[13px] font-normal">
                Example prompts in an empty chat
              </span>
            </label>
            <Switch
              id={`${id}-suggestions`}
              checked={showSuggestions}
              disabled={save.pending}
              onCheckedChange={(checked) => void save.run(() => onShowSuggestionsChange(checked))}
            />
          </div>
        )}
        <ErrorText error={save.error} />
        {trainingNote && (
          <p className="text-muted-foreground m-0 flex items-center gap-1.5 text-[13px] [&_svg]:size-3.5">
            <LockIcon />
            {trainingNote}
          </p>
        )}
        {settingsHref && (
          <a
            href={settingsHref}
            className="flex w-fit items-center gap-1 text-[13px] font-medium underline underline-offset-4 [&_svg]:size-3.5"
          >
            All AI settings
            <ArrowRightIcon />
          </a>
        )}
      </PopoverContent>
    </Popover>
  )
}
