"use client"

import { useEffect, useId, useState, type ReactNode } from "react"

import { MessageAction, MessageActions } from "@/components/ai-elements/message"
import { CheckIcon, CopyIcon, RotateCcwIcon, ThumbsUpIcon, ThumbsDownIcon, XIcon, LockIcon, Undo2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { AssistantMessage } from "../ai-kit/assistant-message"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { FeedbackSentGlassArt } from "../illustrations/feedback-sent-glass-art"
import { FEEDBACK_REASONS, type FeedbackReason } from "./feedback"
import { teamOf, type FeedbackDetails, type FeedbackRating } from "./feedback"
import { staffOf } from "./feedback"

// Copyright (c) 2026 AuthUI · message-feedback 1.0.0 · MIT License · https://authui.pro/license

/** Which part shows under the answer: nothing, the "What went wrong?" panel, or the thanks. */
export type MessageFeedbackView = "idle" | "form" | "sent"

export interface MessageFeedbackProps {
  /** The answer as text: what Copy copies. */
  text: string
  /** The answer as you render it (e.g. `<MessageResponse>{text}</MessageResponse>`); default `text`. */
  children?: ReactNode
  /**
   * Saves a rating on your backend: a thumb (`details` undefined), the panel's details with
   * "Send feedback", `null` when the rating is taken back. Return an `AiError` (or throw) to
   * keep the panel open with the error.
   */
  onFeedback: (rating: FeedbackRating | null, details?: FeedbackDetails) => AiResult
  /** Regenerates the answer (Retry). Without it, no Retry button. */
  onRetry?: () => void
  /** The rating already given (controlled); leave out to let the block keep it. */
  rating?: FeedbackRating | null
  defaultRating?: FeedbackRating | null
  onRatingChange?: (rating: FeedbackRating | null) => void
  /** What shows under the answer (controlled); leave out to let the block keep it. */
  view?: MessageFeedbackView
  defaultView?: MessageFeedbackView
  onViewChange?: (view: MessageFeedbackView) => void
  /** Details to start the panel with (e.g. feedback given before). */
  defaultDetails?: Partial<FeedbackDetails>
  /** The reasons to pick from; default `FEEDBACK_REASONS`. */
  reasons?: readonly FeedbackReason[]
  /** Your product's name, for "Your feedback goes to the Example App team." */
  appName?: string
  /** How long feedback is kept, in days (the privacy note). */
  retentionDays?: number
  /** Your assistant's logo instead of the sparkle. */
  avatar?: ReactNode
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
 * Thumbs up and down on an AI answer. A thumbs-down saves the rating and opens "What went
 * wrong?" with reason pills
 * , a comment
 * , "Include this conversation"
 * ; "Send feedback" sends the details and shows a thank-you card
 * with Undo (back to the panel; the details are taken back)
 * . Built on AI Elements (`Message`, `MessageActions`).
 */
export function MessageFeedback({
  text,
  children,
  onFeedback,
  onRetry,
  rating: ratingProp,
  defaultRating = null,
  onRatingChange,
  view: viewProp,
  defaultView = "idle",
  onViewChange,
  defaultDetails,
  reasons = FEEDBACK_REASONS,
  appName,
  retentionDays = 30,
  avatar,
  className,
}: MessageFeedbackProps) {
  const id = useId()
  const [rating, setRating] = useControllable(ratingProp, defaultRating, onRatingChange)
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [picked, setPicked] = useState<string[]>(defaultDetails?.reasons ?? [])
  const [comment, setComment] = useState(defaultDetails?.comment ?? "")
  const [includeConversation, setIncludeConversation] = useState(
    defaultDetails?.includeConversation ?? true,
  )
  const thumb = useAiAction()
  const send = useAiAction()
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function rate(next: FeedbackRating) {
    if (next === "bad" && rating === "bad") {
      // The rating is saved: the pressed thumb opens or closes the panel.
      setView(view === "form" ? "idle" : "form")
      return
    }
    const value = rating === next ? null : next
    if (await thumb.run(() => onFeedback(value))) {
      setRating(value)
      setView(value === "bad" ? "form" : "idle")
    }
  }

  async function sendDetails() {
    const details: FeedbackDetails = {
      reasons: picked,
      comment: comment.trim(),
      includeConversation,
    }
    if (await send.run(() => onFeedback("bad", details))) setView("sent")
  }

  async function undo() {
    // Back to the panel: the rating stays, the details are taken back.
    if (await send.run(() => onFeedback("bad"))) setView("form")
  }

  const team = teamOf(appName)
  const note = `Reviewed by ${staffOf(appName)}. Kept ${String(retentionDays)} days.`

  return (
    <AssistantMessage
      avatar={avatar}
      className={className}
      footer={
        <>
          <MessageActions className="-ml-1.5">
            <MessageAction
              label={copied ? "Copied" : "Copy"}
              onClick={() => {
                void navigator.clipboard.writeText(text).then(() => setCopied(true))
              }}
            >
              {copied ? (
                <CheckIcon />
              ) : (
                <CopyIcon />
              )}
            </MessageAction>
            {onRetry && (
              <MessageAction label="Retry" onClick={onRetry}>
                <RotateCcwIcon />
              </MessageAction>
            )}
            <MessageAction
              label="Good response"
              aria-pressed={rating === "good"}
              variant={rating === "good" ? "secondary" : "ghost"}
              disabled={thumb.pending}
              onClick={() => void rate("good")}
            >
              <ThumbsUpIcon />
            </MessageAction>
            <MessageAction
              label="Bad response"
              aria-pressed={rating === "bad"}
              aria-expanded={view === "form"}
              aria-controls={view === "form" ? `${id}-panel` : undefined}
              variant={rating === "bad" ? "secondary" : "ghost"}
              disabled={thumb.pending}
              onClick={() => void rate("bad")}
            >
              <ThumbsDownIcon />
            </MessageAction>
          </MessageActions>
          <ErrorText error={thumb.error} />

          {view === "form" && (
            <section
              id={`${id}-panel`}
              aria-labelledby={`${id}-title`}
              className="bg-card text-card-foreground relative grid gap-3 rounded-lg border p-4"
            >
              <div className="grid gap-1 pr-10">
                <h3 id={`${id}-title`} className="m-0 text-sm font-semibold">
                  What went wrong?
                </h3>
                <p className="text-muted-foreground m-0 text-[13px]">
                  Your feedback goes to {team}.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Close"
                className="text-muted-foreground absolute top-2 right-2"
                onClick={() => setView("idle")}
              >
                <XIcon />
              </Button>
              <ToggleGroup
                type="multiple"
                variant="outline"
                size="sm"
                spacing={2}
                aria-label="Reasons"
                className="flex-wrap"
                value={picked}
                onValueChange={setPicked}
              >
                {reasons.map((reason) => (
                  <ToggleGroupItem
                    key={reason.id}
                    value={reason.id}
                    className="data-[state=on]:border-foreground/40 gap-1.5 font-normal data-[state=on]:font-medium"
                  >
                    {picked.includes(reason.id) && (
                      <CheckIcon />
                    )}
                    {reason.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <Textarea
                aria-label="Details"
                placeholder="What should the answer have said? (optional)"
                className="min-h-16"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
              <div className="flex items-center gap-2">
                <Checkbox
                  id={`${id}-chat`}
                  checked={includeConversation}
                  onCheckedChange={(checked) => setIncludeConversation(checked === true)}
                />
                <Label htmlFor={`${id}-chat`} className="font-normal">
                  Include this conversation
                </Label>
              </div>
              <p className="text-muted-foreground m-0 flex items-center gap-1.5 text-[13px] [&_svg]:size-3.5">
                <LockIcon />
                {note}
              </p>
              <ErrorText error={send.error} />
              <div className="flex flex-wrap items-center justify-end gap-2 max-sm:[&>*]:flex-1">
                <Button type="button" variant="outline" size="sm" onClick={() => setView("idle")}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={send.pending}
                  onClick={() => void sendDetails()}
                >
                  Send feedback
                </Button>
              </div>
            </section>
          )}

          {view === "sent" && (
            <div
              role="status"
              className="bg-card text-card-foreground flex flex-wrap items-center gap-4 rounded-lg border p-4"
            >
              <div className="grid min-w-48 flex-1 gap-1">
                <p className="m-0 text-sm font-semibold">Thanks, we got it</p>
                <p className="text-muted-foreground m-0 text-[13px]">
                  {team.charAt(0).toUpperCase() + team.slice(1)} reviews every report.
                  {` Kept ${String(retentionDays)} days.`}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2 justify-self-start"
                  disabled={send.pending}
                  onClick={() => void undo()}
                >
                  <Undo2Icon />
                  Undo
                </Button>
                <ErrorText error={send.error} />
              </div>
              <FeedbackSentGlassArt className="mx-auto shrink-0" />
            </div>
          )}
        </>
      }
    >
      {children ?? <p className="m-0">{text}</p>}
    </AssistantMessage>
  )
}
