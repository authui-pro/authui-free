"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 768d6aff · MIT License · https://authui.pro/license

/**
 * A link-style button ("How instructions work" by default) that opens a short explanation in a
 * popover, with Got it.
 */
export function HowInstructionsWork({
  children = "How instructions work",
  assistantName = "Assistant",
  defaultOpen = false,
  className,
}: {
  /** The link's text. */
  children?: string
  assistantName?: string
  defaultOpen?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="link"
          className={cn("h-auto px-0 text-sm font-medium underline underline-offset-4", className)}
        >
          {children}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="grid w-80 gap-2 p-4">
        <p className="m-0 text-sm font-semibold">How instructions work</p>
        <ul className="text-muted-foreground m-0 grid list-disc gap-1.5 pl-5 text-[13px]">
          <li>{assistantName} reads them at the start of every new chat.</li>
          <li>Only you can see them. They’re sent with your messages to the model.</li>
          <li>They use some of the context window, not credits.</li>
        </ul>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-1 justify-self-start"
          onClick={() => setOpen(false)}
        >
          Got it
        </Button>
      </PopoverContent>
    </Popover>
  )
}
