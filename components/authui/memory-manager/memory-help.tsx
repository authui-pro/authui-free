"use client"

import { useState, type ComponentProps, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 13593f32 · MIT License · https://authui.pro/license

/**
 * "How memory works": a popover with three short points and "Got it". `children` is the
 * trigger (a link-style button); `assistantName` names your assistant.
 */
export function MemoryHelp({
  children,
  assistantName = "Assistant",
  defaultOpen = false,
}: {
  children: ReactNode
  assistantName?: string
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="start" className="grid w-80 gap-3 text-[13px]">
        <p className="m-0 text-sm font-semibold">How memory works</p>
        <ul className="text-muted-foreground m-0 grid gap-1 pl-4.5">
          <li>{assistantName} saves short facts you share, like your role or preferred format.</li>
          <li>Each memory shows when and where it was saved.</li>
          <li>
            Delete any memory, or turn memory off, at any time. Deleted memories aren&apos;t used in
            new chats.
          </li>
        </ul>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="justify-self-start"
          onClick={() => setOpen(false)}
        >
          Got it
        </Button>
      </PopoverContent>
    </Popover>
  )
}

/** The underlined link that opens `MemoryHelp` (or any link-style action in these blocks). */
export function MemoryLink({ children, className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "text-foreground focus-visible:outline-ring inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-transparent p-0 text-sm font-medium underline underline-offset-3 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
