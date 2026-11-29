"use client"

import { useEffect, useId, useState, type ComponentProps, type ReactNode } from "react"
import { toast } from "sonner"

import { MessageAction, MessageActions } from "@/components/ai-elements/message"
import { CheckIcon, CopyIcon, RotateCcwIcon, ThumbsUpIcon, ThumbsDownIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Toaster } from "@/components/ui/sonner"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { AssistantMessage } from "../ai-kit/assistant-message"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { ThanksBubblePencilArt } from "../illustrations/thanks-bubble-pencil-art"
import { FEEDBACK_REASONS, type FeedbackReason } from "./feedback"
import type { FeedbackDetails, FeedbackRating } from "./feedback"

// Copyright (c) 2026 AuthUI · message-feedback-thanks 1.0.0 · MIT License · https://authui.pro/license

export interface MessageFeedbackThanksProps {
  /** The answer as text: what Copy copies. */
  text: string
  /** The answer as you render it (e.g. `<MessageResponse>{text}</MessageResponse>`); default `text`. */
  children?: ReactNode
  /**
   * Saves a rating on your backend: thumbs up, thumbs down with the popover's details, `null`
   * when the rating is taken back (the pressed thumb, Undo). Return an `AiError` (or throw) to
   * keep things as they were, with the error.
   */
  onFeedback: (rating: FeedbackRating | null, details?: FeedbackDetails) => AiResult
  /** Regenerates the answer (Retry). Without it, no Retry button. */
  onRetry?: () => void
  /** The rating already given (controlled); leave out to let the block keep it. */
  rating?: FeedbackRating | null
  defaultRating?: FeedbackRating | null
  onRatingChange?: (rating: FeedbackRating | null) => void
  /** Whether the "What went wrong?" popover is open (controlled); leave out to let it be. */
  reasonsOpen?: boolean
  defaultReasonsOpen?: boolean
  onReasonsOpenChange?: (open: boolean) => void
  /** The reasons to pick from; default `FEEDBACK_REASONS`. */
  reasons?: readonly FeedbackReason[]
  /** Your assistant's name, for "It helps us improve Assistant." */
  assistantName?: string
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
 * shadcn/ui's sonner `Toaster`, for the toast below: mount it once in your layout (or your own
 * `<Toaster />` if you already have one; one per app).
 */
export function FeedbackToaster(props: ComponentProps<typeof Toaster>) {
  return <Toaster {...props} />
}

/**
 * The "Feedback sent" toast (sonner: mount shadcn/ui's `<Toaster />` once in your layout). The
 * block shows it after a rating; call it yourself to show the same toast elsewhere.
 */
export function showFeedbackToast(
  rating: FeedbackRating,
  { onUndo, duration }: { onUndo?: () => void; duration?: number } = {},
) {
  return toast.success("Feedback sent", {
    description: `Rated “${rating === "good" ? "Good response" : "Bad response"}”`,
    ...(duration !== undefined && { duration }),
    ...(onUndo && { action: { label: "Undo", onClick: onUndo } }),
  })
}

/**
 * Thumbs up and down on an AI answer, with thanks. A thumbs-up shows a thank-you card with a
 * pencil sketch and a "Feedback sent" toast
 * with Undo
 * ; a thumbs-down opens "What went wrong?"
 * with reason pills
 * and a comment
 * . Pressing a pressed thumb takes the rating back. Built on AI Elements (`Message`,
 * `MessageActions`); the toast is sonner (shadcn/ui `Toaster` in your layout).
 */
export function MessageFeedbackThanks({
  text,
  children,
  onFeedback,
  onRetry,
  rating: ratingProp,
  defaultRating = null,
  onRatingChange,
  reasonsOpen: reasonsOpenProp,
  defaultReasonsOpen = false,
  onReasonsOpenChange,
  reasons = FEEDBACK_REASONS,
  assistantName = "the assistant",
  avatar,
  className,
}: MessageFeedbackThanksProps) {
  const id = useId()
  const [rating, setRating] = useControllable(ratingProp, defaultRating, onRatingChange)
  const [reasonsOpen, setReasonsOpen] = useControllable(
    reasonsOpenProp,
    defaultReasonsOpen,
    onReasonsOpenChange,
  )
  const [picked, setPicked] = useState<string[]>([])
  const [comment, setComment] = useState("")
  const action = useAiAction()
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function save(next: FeedbackRating | null, details?: FeedbackDetails) {
    const before = rating
    if (!(await action.run(() => onFeedback(next, details)))) return false
    setRating(next)
    if (next) {
      showFeedbackToast(next, {
        onUndo: () => {
          void action.run(() => onFeedback(before)).then((ok) => ok && setRating(before))
        },
      })
    }
    return true
  }

  async function sendBad() {
    const details: FeedbackDetails = {
      reasons: picked,
      comment: comment.trim(),
      includeConversation: false,
    }
    if (await save("bad", details)) setReasonsOpen(false)
  }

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
              disabled={action.pending}
              onClick={() => void save(rating === "good" ? null : "good")}
            >
              <ThumbsUpIcon />
            </MessageAction>
            <Popover
              open={reasonsOpen}
              onOpenChange={(open) => {
                // A pressed thumbs-down takes the rating back instead of asking again.
                if (open && rating === "bad") void save(null)
                else setReasonsOpen(open)
              }}
            >
              <PopoverTrigger asChild>
                <MessageAction
                  label="Bad response"
                  aria-pressed={rating === "bad"}
                  variant={rating === "bad" ? "secondary" : "ghost"}
                  disabled={action.pending}
                >
                  <ThumbsDownIcon />
                </MessageAction>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                aria-labelledby={`${id}-title`}
                className="grid w-[min(21rem,calc(100vw-2rem))] gap-3"
              >
                <p id={`${id}-title`} className="m-0 text-sm font-semibold">
                  What went wrong?
                </p>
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
                  placeholder="Add details (optional)"
                  className="min-h-12"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                />
                <ErrorText error={reasonsOpen ? action.error : null} />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setReasonsOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={action.pending}
                    onClick={() => void sendBad()}
                  >
                    Send
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </MessageActions>
          {!reasonsOpen && <ErrorText error={action.error} />}

          {rating === "good" && (
            <div
              role="status"
              className="bg-card text-card-foreground flex flex-wrap items-center gap-4 rounded-lg border p-4"
            >
              <ThanksBubblePencilArt className="mx-auto shrink-0" />
              <div className="grid min-w-48 flex-1 gap-1">
                <p className="m-0 text-sm font-semibold">Thanks for the feedback</p>
                <p className="text-muted-foreground m-0 text-[13px]">
                  It helps us improve {assistantName}.
                </p>
                <p className="text-muted-foreground m-0 text-[13px]">
                  Only the rating is stored, not the chat.
                </p>
              </div>
            </div>
          )}
        </>
      }
    >
      {children ?? <p className="m-0">{text}</p>}
    </AssistantMessage>
  )
}
