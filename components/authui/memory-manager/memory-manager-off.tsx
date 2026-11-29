"use client"

import { useId, useState } from "react"

import { BookmarkIcon, InfoIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { MemoryCardsGlassArt } from "../illustrations/memory-cards-glass-art"
import { MemorySwitchGlassArt } from "../illustrations/memory-switch-glass-art"
import { MEMORY_LIMIT } from "./memory"
import type { Memory } from "./memory"
import { memoryCount } from "./memory"
import { MemoryHelp, MemoryLink } from "./memory-help"

// Copyright (c) 2026 AuthUI · memory-manager-off 1.0.0 · MIT License · https://authui.pro/license

/** Memory still off (the intro), or just turned on. */
export type MemoryManagerOffView = "off" | "on"

/** What the intro shows as examples: plain, so they fit any product. */
export const EXAMPLE_MEMORIES: readonly Memory[] = [
  { id: "role", text: "Works as a product manager", source: "From a chat" },
  { id: "format", text: "Prefers bullet-point answers", source: "Added by you" },
]

export interface MemoryManagerOffProps {
  /** Saves memory on or off on your backend. Return an `AiError` (or throw) to stay as it was. */
  onToggleMemory: (enabled: boolean) => AiResult
  /** Closes the block after "Memory is on" (Done). Without it, no Done button. */
  onDone?: () => void
  /** What the block shows (controlled); leave out to let the block keep it. */
  view?: MemoryManagerOffView
  defaultView?: MemoryManagerOffView
  onViewChange?: (view: MemoryManagerOffView) => void
  /** Example memories under "What it might remember"; default `EXAMPLE_MEMORIES`. */
  examples?: readonly Memory[]
  /** How many memories a person can keep. */
  limit?: number
  /** Your assistant's name: "Let Assistant remember you". */
  assistantName?: string
  className?: string
}

/** A value that is controlled when its prop is given, else kept here. */
function useControllable<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [own, setOwn] = useState(initial)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}

/**
 * Memory is off and nothing is saved: a glass picture, what memory keeps
 * , two example memories
 * and "Turn on memory". Then "Memory is on"
 * with its switch (turning it off goes back)
 * .
 */
export function MemoryManagerOff({
  onToggleMemory,
  onDone,
  view: viewProp,
  defaultView = "off",
  onViewChange,
  examples = EXAMPLE_MEMORIES,
  limit = MEMORY_LIMIT,
  assistantName = "Assistant",
  className,
}: MemoryManagerOffProps) {
  const id = useId()
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const toggle = useAiAction()

  async function turn(next: boolean) {
    if (await toggle.run(() => onToggleMemory(next))) setView(next ? "on" : "off")
  }

  return (
    <Card
      role="region"
      aria-labelledby={`${id}-title`}
      className={cn("w-full max-w-130", className)}
    >
      <CardContent className="grid justify-items-center gap-2 py-4 text-center">
        {view === "on" ? (
          <>
            <MemorySwitchGlassArt className="mb-2" />
            <h3 id={`${id}-title`} className="m-0 text-base font-semibold">
              Memory is on
            </h3>
            <p className="text-muted-foreground m-0 max-w-100 text-sm text-balance">
              {assistantName} will save useful facts as you chat. You&apos;ll see a “Memory updated”
              line each time, with Undo.
            </p>
            <div className="mt-2 flex w-full max-w-100 items-center gap-3 rounded-lg border px-4 py-3 text-left">
              <div className="grid flex-1 gap-0.5">
                <Label htmlFor={`${id}-switch`}>Memory</Label>
                <span className="text-muted-foreground text-[13px]">
                  {`On · ${memoryCount(0, limit)}`}
                </span>
              </div>
              <Switch
                id={`${id}-switch`}
                checked
                disabled={toggle.pending}
                onCheckedChange={(checked) => void turn(checked)}
              />
            </div>
            <ErrorText error={toggle.error} />
            {onDone && (
              <Button type="button" className="mt-3 max-sm:w-full" onClick={onDone}>
                Done
              </Button>
            )}
          </>
        ) : (
          <>
            <MemoryCardsGlassArt className="mb-2" />
            <h3 id={`${id}-title`} className="m-0 text-base font-semibold">
              Let {assistantName} remember you
            </h3>
            <p className="text-muted-foreground m-0 max-w-100 text-sm text-balance">
              With memory on, {assistantName} keeps facts like your role and preferred format across
              chats. You can see and delete every memory here.
            </p>
            <div className="mt-2 grid w-full max-w-100 gap-2 text-left">
              <p className="text-muted-foreground m-0 text-xs font-medium">
                What it might remember
              </p>
              {examples.map((memory) => (
                <div
                  key={memory.id}
                  className="bg-muted/50 text-muted-foreground flex min-w-0 items-center gap-2 rounded-lg border px-3 py-2 text-[13px] [&_svg]:size-4"
                >
                  <BookmarkIcon />
                  <span className="text-foreground min-w-0 flex-1">{memory.text}</span>
                  {memory.source && <span className="shrink-0 text-xs">{memory.source}</span>}
                </div>
              ))}
            </div>
            <ErrorText error={toggle.error} />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-4 max-sm:w-full max-sm:flex-col">
              <Button
                type="button"
                className="max-sm:w-full"
                disabled={toggle.pending}
                onClick={() => void turn(true)}
              >
                Turn on memory
              </Button>
              <MemoryHelp assistantName={assistantName}>
                <MemoryLink>How memory works</MemoryLink>
              </MemoryHelp>
            </div>
            <p className="text-muted-foreground m-0 mt-2 inline-flex items-center gap-1.5 text-[13px] [&_svg]:size-3.5">
              <InfoIcon />
              Keeps up to {limit.toLocaleString("en-US")} memories. Delete any of them anytime.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
