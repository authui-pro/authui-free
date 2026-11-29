import type { ComponentProps, ReactNode } from "react"

import { SparklesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file beff5392 · MIT License · https://authui.pro/license

/** The look of the “AI-generated” label (a violet pill); use it on a button that opens details. */
export const AI_LABEL_CLASS =
  "inline-flex h-6 w-fit shrink-0 items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2 text-xs font-medium whitespace-nowrap text-violet-700 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-300 [&_svg]:size-3"

/** The label's sparkle and text (default “AI-generated”), for your own trigger. */
export function AiLabelContent({ children = "AI-generated" }: { children?: ReactNode }) {
  return (
    <>
      <SparklesIcon />
      {children}
    </>
  )
}

/** The “AI-generated” label, a plain badge next to what the AI wrote. */
export function AiLabel({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span className={cn(AI_LABEL_CLASS, className)} {...props}>
      <AiLabelContent>{children}</AiLabelContent>
    </span>
  )
}

/** The “Assistant can make mistakes” line. */
export const checkFactsOf = (assistantName: string) =>
  `${assistantName} can make mistakes. Check important info.`

/**
 * “How Assistant works”: what the assistant writes from and that it labels its work, for a popover.
 * Close goes back; `href` adds a link to your page about the AI.
 */
export function HowAssistantWorks({
  assistantName = "Assistant",
  modelName = "Atlas",
  href,
  onClose,
  className,
}: {
  assistantName?: string
  /** The model family, for “writes with Atlas models”. */
  modelName?: string
  /** Your page about how the AI works (“Read more”). */
  href?: string
  onClose: () => void
  className?: string
}) {
  return (
    <div className={cn("grid gap-3 text-[13px]", className)}>
      <p className="m-0 text-sm font-semibold">How {assistantName} works</p>
      <p className="text-muted-foreground m-0 leading-relaxed">
        {assistantName} writes with {modelName} models from files, pages and data your workspace
        shares with it. It labels everything it writes.
      </p>
      <p className="text-muted-foreground m-0 leading-relaxed">{checkFactsOf(assistantName)}</p>
      <div className="flex items-center justify-end gap-2">
        {href && (
          <Button variant="link" size="sm" className="mr-auto px-0" asChild>
            <a href={href} target="_blank" rel="noreferrer">
              Read more
            </a>
          </Button>
        )}
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  )
}
