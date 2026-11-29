"use client"

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react"

import { Source, Sources, SourcesContent, SourcesTrigger } from "@/components/ai-elements/sources"
import { BookOpenIcon, ChevronDownIcon, GlobeIcon, FileTextIcon, InfoIcon, ThumbsUpIcon, ThumbsDownIcon, FlagIcon } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { AssistantAvatar } from "../ai-kit/assistant-avatar"
import { isAiError } from "../ai-kit/ai-error"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { ReportSentUiArt } from "../illustrations/report-sent-ui-art"
import { AI_LABEL_CLASS, AiLabelContent } from "./ai-label"
import { checkFactsOf } from "./ai-label"
import { HowAssistantWorks } from "./ai-label"
import { initialsOf, type AiEditor } from "./disclosure"
import type { AiSource } from "./disclosure"
import type { DisclosureFeedback, DisclosureRating, DisclosureReport } from "./disclosure"
import { BadFeedbackForm, ReportDialog, showDisclosureToast } from "./disclosure-feedback"

// Copyright (c) 2026 AuthUI · ai-disclosure 1.0.0 · MIT License · https://authui.pro/license

export { DisclosureToaster, showDisclosureToast } from "./disclosure-feedback"

/**
 * Where the disclosure is: the card closed or open, its “How Assistant works” or “What went
 * wrong?” page, the report dialog, or the dialog's “Thanks for reporting”.
 */
export type DisclosureView = "closed" | "card" | "how" | "bad" | "report" | "sent"

export interface AiDisclosureProps {
  /** The label's text; default “AI-generated”. */
  label?: ReactNode
  /** Your assistant's name: “Written by Assistant”. */
  assistantName?: string
  /** The line under it: what it wrote from. */
  basis?: string
  /** The model family (“Atlas”). */
  modelName?: string
  /** The model's id, shown in mono beside the family. */
  modelId?: string
  /** When it was written, already formatted (“Nov 28, 2026, 10:38”). */
  generatedAt: string
  /** Who edited the AI text, and when; leave out when nobody did. */
  editedBy?: AiEditor
  /** The files and pages it used. */
  sources?: readonly AiSource[]
  /** Saves a thumbs up or down (with reasons) on your backend. */
  onFeedback: (feedback: DisclosureFeedback) => AiResult
  /** Sends a report to your backend. Return an `AiError` (or throw) to keep the form open. */
  onReport: (report: DisclosureReport) => AiResult
  /** Your product's name, for “Tell the Example App team…”. */
  appName?: string
  /** The rating already given. */
  defaultRating?: DisclosureRating | null
  /** Reasons and comment to start “What went wrong?” with. */
  defaultFeedback?: Partial<Pick<DisclosureFeedback, "reasons" | "comment">>
  /** The report form's starting values. */
  defaultReport?: Partial<DisclosureReport>
  /** Your page about how the AI works (a “Read more” link in “How Assistant works”). */
  learnMoreHref?: string
  /** Where the disclosure is (controlled); leave out to let the block keep it. */
  view?: DisclosureView
  defaultView?: DisclosureView
  onViewChange?: (view: DisclosureView) => void
  className?: string
}

/** `Sources` is a Collapsible typed as a div: open it at first. */
const OPEN = { defaultOpen: true } as ComponentProps<"div">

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
 * An “AI-generated” label to put beside AI-written content. Hovering it (or a click, a tap, Enter)
 * opens a card: who wrote it and from what
 * , the model and time
 * , who edited it
 * , the sources (AI Elements `Sources`)
 * , a check-facts note
 * , thumbs up / down (“What went wrong?”) and Report (a dialog, then “Thanks for reporting”)
 * , “How Assistant works”
 * . shadcn/ui `Popover`; a hover opens it, a click keeps it open.
 */
export function AiDisclosure({
  label,
  assistantName = "Assistant",
  basis = "AI-generated from your workspace data",
  modelName = "Atlas",
  modelId,
  generatedAt,
  editedBy,
  sources = [],
  onFeedback,
  onReport,
  appName,
  defaultRating = null,
  defaultFeedback,
  defaultReport,
  learnMoreHref,
  view: viewProp,
  defaultView = "closed",
  onViewChange,
  className,
}: AiDisclosureProps) {
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  // A hover opens the card for a moment; a click (or a page inside it) keeps it open.
  const pinned = useRef(false)
  // Focus moves into the card only when a click or a key opened it, never on a hover.
  const clicked = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const [rating, setRating] = useState<DisclosureRating | null>(defaultRating)
  const rate = useAiAction()

  const open = view === "card" || view === "how" || view === "bad"

  function hoverIn(event: PointerEvent) {
    if (event.pointerType !== "mouse") return
    clearTimeout(timer.current)
    if (view === "closed") timer.current = setTimeout(() => setView("card"), 150)
  }
  function hoverOut(event: PointerEvent) {
    if (event.pointerType !== "mouse") return
    clearTimeout(timer.current)
    if (!pinned.current && view === "card") timer.current = setTimeout(() => setView("closed"), 250)
  }
  function go(next: DisclosureView) {
    pinned.current = next !== "closed"
    setView(next)
  }

  async function rateGood() {
    if (await rate.run(() => onFeedback({ rating: "good", reasons: [], comment: "" }))) {
      setRating("good")
      showDisclosureToast("thanks")
    }
  }
  async function sendBad(reasons: string[], comment: string) {
    const result = await onFeedback({ rating: "bad", reasons, comment })
    if (isAiError(result)) return result
    setRating("bad")
    showDisclosureToast("sent", { appName })
    go("closed")
  }

  return (
    <>
      <Popover open={open} onOpenChange={(next) => go(next ? "card" : "closed")}>
        <PopoverTrigger
          className={cn(
            AI_LABEL_CLASS,
            "focus-visible:ring-ring/50 cursor-pointer outline-none focus-visible:ring-[3px]",
            className,
          )}
          onPointerEnter={hoverIn}
          onPointerLeave={hoverOut}
          onClick={(event) => {
            event.preventDefault()
            clicked.current = true
            go(open && pinned.current ? "closed" : "card")
          }}
        >
          <AiLabelContent>{label}</AiLabelContent>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-80 max-w-[calc(100vw-2rem)] gap-0 p-0"
          aria-label="About this AI content"
          onPointerEnter={hoverIn}
          onPointerLeave={hoverOut}
          onPointerDown={() => {
            pinned.current = true
          }}
          onOpenAutoFocus={(event) => {
            if (!clicked.current) event.preventDefault()
            clicked.current = false
          }}
        >
          {view === "how" && (
            <HowAssistantWorks
              className="p-4"
              assistantName={assistantName}
              modelName={modelName}
              href={learnMoreHref}
              onClose={() => go("card")}
            />
          )}
          {view === "bad" && (
            <div className="p-4">
              <BadFeedbackForm
                defaultReasons={defaultFeedback?.reasons}
                defaultComment={defaultFeedback?.comment}
                onSend={sendBad}
                onCancel={() => go("card")}
              />
            </div>
          )}
          {view === "card" && (
            <div className="divide-border grid divide-y text-[13px] [&>*]:px-4 [&>*]:py-3">
              <div className="flex items-center gap-3 !pt-4">
                <AssistantAvatar />
                <div className="grid">
                  <span className="text-sm font-semibold">Written by {assistantName}</span>
                  <span className="text-muted-foreground">{basis}</span>
                </div>
              </div>
              <dl className="m-0 grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-1.5 tabular-nums">
                <dt className="text-muted-foreground">Model</dt>
                <dd className="m-0 flex min-w-0 items-center gap-1.5">
                  {modelName}
                  {modelId && (
                    <span className="text-muted-foreground truncate font-mono">{modelId}</span>
                  )}
                </dd>
                <dt className="text-muted-foreground">Generated</dt>
                <dd className="m-0">{generatedAt}</dd>
              </dl>
              {editedBy && (
                <div className="text-muted-foreground flex items-center gap-2">
                  <Avatar size="sm">
                    <AvatarFallback>{initialsOf(editedBy)}</AvatarFallback>
                  </Avatar>
                  <span>
                    <strong className="text-foreground font-medium">
                      Edited by {editedBy.name}
                    </strong>{" "}
                    · {editedBy.at}
                  </span>
                </div>
              )}
              {sources.length > 0 && (
                <Sources {...OPEN} className="text-foreground mb-0 text-[13px]">
                  <SourcesTrigger
                    count={sources.length}
                    className="text-muted-foreground hover:text-foreground [&_svg]:size-4"
                  >
                    <BookOpenIcon />
                    Used {sources.length} sources
                    <ChevronDownIcon />
                  </SourcesTrigger>
                  <SourcesContent className="mt-2 w-full gap-1.5">
                    {sources.map((source) => (
                      <Source
                        key={source.id}
                        href={source.href}
                        className="flex min-w-0 items-center gap-2"
                      >
                        <span className="text-muted-foreground shrink-0 [&_svg]:size-3.5">
                          {source.kind === "page" ? (
                            <GlobeIcon />
                          ) : (
                            <FileTextIcon />
                          )}
                        </span>
                        <span className="truncate font-mono text-xs">{source.title}</span>
                      </Source>
                    ))}
                  </SourcesContent>
                </Sources>
              )}
              <div>
                <p className="text-muted-foreground m-0 flex gap-2 rounded-md border px-3 py-2 [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
                  <InfoIcon />
                  {checkFactsOf(assistantName)}
                </p>
              </div>
              <div className="grid gap-1 !pb-4">
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Good answer"
                    aria-pressed={rating === "good"}
                    disabled={rate.pending}
                    onClick={() => void rateGood()}
                  >
                    <ThumbsUpIcon />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Bad answer"
                    aria-pressed={rating === "bad"}
                    onClick={() => go("bad")}
                  >
                    <ThumbsDownIcon />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground"
                    aria-haspopup="dialog"
                    onClick={() => go("report")}
                  >
                    <FlagIcon />
                    Report
                  </Button>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="text-foreground ml-auto px-0 text-[13px] underline underline-offset-4"
                    onClick={() => go("how")}
                  >
                    How {assistantName} works
                  </Button>
                </div>
                <ErrorText error={rate.error} />
              </div>
            </div>
          )}
        </PopoverContent>
      </Popover>
      <ReportDialog
        view={view === "report" ? "form" : view === "sent" ? "sent" : null}
        onViewChange={(next) =>
          go(next === "form" ? "report" : next === "sent" ? "sent" : "closed")
        }
        onReport={onReport}
        art={<ReportSentUiArt />}
        appName={appName}
        defaultReport={defaultReport}
      />
    </>
  )
}
