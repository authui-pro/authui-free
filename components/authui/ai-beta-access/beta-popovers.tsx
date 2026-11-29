"use client"

import { useState, type ComponentProps, type ReactNode } from "react"

import { CheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { BETA_DETAILS, BETA_TERMS } from "./beta"

// Copyright (c) 2026 AuthUI · shared file cff4eb86 · MIT License · https://authui.pro/license

/** A link-looking button that opens one of the popovers below. */
export function BetaLink({ children, className, ...props }: ComponentProps<"button">) {
  return (
    <Button
      type="button"
      variant="link"
      className={cn(
        "text-foreground h-auto p-0 text-[13px] font-normal underline underline-offset-4",
        className,
      )}
      {...props}
    >
      {children}
    </Button>
  )
}

/**
 * "What's in the beta": the beta's features, a note on credits and feedback, and a "Beta terms"
 * link that turns the popover into the terms. `children` is the trigger (one element).
 */
export function BetaDetailsPopover({
  children,
  featureName,
  details = BETA_DETAILS,
  note,
  terms = BETA_TERMS,
  open,
  defaultOpen,
  onOpenChange,
}: {
  children: ReactNode
  /** "Agents" → "Agents beta". */
  featureName: string
  details?: readonly string[]
  /** A line under the list, e.g. "Runs use the same credits per message as chat." */
  note?: string
  terms?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [page, setPage] = useState<"details" | "terms">("details")
  const [ownOpen, setOwnOpen] = useState(defaultOpen ?? false)
  const shown = open ?? ownOpen
  const setShown = (next: boolean) => {
    if (open === undefined) setOwnOpen(next)
    onOpenChange?.(next)
    if (!next) setPage("details")
  }

  return (
    <Popover open={shown} onOpenChange={setShown}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        align="end"
        className="grid w-[min(20rem,calc(100vw-2rem))] gap-3 text-[13px]"
      >
        {page === "terms" ? (
          <BetaTermsContent terms={terms} onDone={() => setShown(false)} />
        ) : (
          <>
            <p className="m-0 text-sm font-semibold">{featureName} beta</p>
            <ul className="m-0 grid list-none gap-2 p-0">
              {details.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="mt-0.5 text-emerald-700 dark:text-emerald-400 [&_svg]:size-3.5">
                    <CheckIcon />
                  </span>
                  {line}
                </li>
              ))}
            </ul>
            {note && <p className="text-muted-foreground m-0">{note}</p>}
            <div className="flex items-center justify-between gap-3">
              <BetaLink onClick={() => setPage("terms")}>Beta terms</BetaLink>
              <Button type="button" variant="outline" size="sm" onClick={() => setShown(false)}>
                Got it
              </Button>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}

function BetaTermsContent({ terms, onDone }: { terms: string; onDone: () => void }) {
  return (
    <>
      <p className="m-0 text-sm font-semibold">Beta terms in short</p>
      <p className="text-muted-foreground m-0">{terms}</p>
      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={onDone}>
          Got it
        </Button>
      </div>
    </>
  )
}

/** "Beta terms in short", from the "beta terms" link of a consent checkbox. */
export function BetaTermsPopover({
  children,
  terms = BETA_TERMS,
  defaultOpen,
}: {
  children: ReactNode
  terms?: string
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen ?? false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        align="start"
        className="grid w-[min(20rem,calc(100vw-2rem))] gap-3 text-[13px]"
      >
        <BetaTermsContent terms={terms} onDone={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  )
}
