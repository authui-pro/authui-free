"use client"

import { useId, useState, type ComponentProps, type ReactNode } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Toaster } from "@/components/ui/sonner"
import { Textarea } from "@/components/ui/textarea"
import { Toggle } from "@/components/ui/toggle"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import {
  FEEDBACK_REASONS,
  REPORT_REASONS,
  teamOf,
  type DisclosureReason,
  type DisclosureReport,
} from "./disclosure"

// Copyright (c) 2026 AuthUI · shared file 717cf5b4 · MIT License · https://authui.pro/license

/**
 * shadcn/ui's sonner `Toaster`, for the feedback toasts: mount it once in your layout (or keep
 * your own `<Toaster />`; one per app).
 */
export function DisclosureToaster(props: ComponentProps<typeof Toaster>) {
  return <Toaster {...props} />
}

/**
 * The toast after a rating: “Thanks for your feedback” (thumbs up) or “Feedback sent” (a
 * thumbs-down with reasons). Call it yourself to show the same toast elsewhere.
 */
export function showDisclosureToast(
  kind: "thanks" | "sent",
  { appName, duration }: { appName?: string; duration?: number } = {},
) {
  const options = duration !== undefined ? { duration } : {}
  return kind === "thanks"
    ? toast.success("Thanks for your feedback", options)
    : toast.success("Feedback sent", {
        description: `Thanks, ${teamOf(appName)} will review it.`,
        ...options,
      })
}

/**
 * “What went wrong?” after a thumbs-down, for a popover: reason pills (several at once), a comment
 * and Send. `onSend` reaches your backend; an `AiError` keeps the form open.
 */
export function BadFeedbackForm({
  reasons = FEEDBACK_REASONS,
  defaultReasons = [],
  defaultComment = "",
  onSend,
  onCancel,
}: {
  reasons?: readonly DisclosureReason[]
  defaultReasons?: string[]
  defaultComment?: string
  onSend: (reasons: string[], comment: string) => AiResult
  onCancel: () => void
}) {
  const id = useId()
  const [picked, setPicked] = useState(defaultReasons)
  const [comment, setComment] = useState(defaultComment)
  const send = useAiAction()

  return (
    <form
      className="grid gap-3"
      aria-labelledby={`${id}-title`}
      onSubmit={(event) => {
        event.preventDefault()
        const ordered = reasons.map((r) => r.id).filter((r) => picked.includes(r))
        void send.run(() => onSend(ordered, comment.trim()))
      }}
    >
      <p id={`${id}-title`} className="m-0 text-sm font-semibold">
        What went wrong?
      </p>
      <div className="flex flex-wrap gap-2">
        {reasons.map((reason) => (
          <Toggle
            key={reason.id}
            variant="outline"
            size="sm"
            className="data-[state=on]:bg-muted font-normal data-[state=on]:font-medium"
            pressed={picked.includes(reason.id)}
            onPressedChange={(on) =>
              setPicked((list) => (on ? [...list, reason.id] : list.filter((r) => r !== reason.id)))
            }
          >
            {reason.label}
          </Toggle>
        ))}
      </div>
      <Textarea
        aria-label="Tell us more (optional)"
        placeholder="Tell us more (optional)"
        className="min-h-16"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />
      <ErrorText error={send.error} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={send.pending}>
          Send
        </Button>
      </div>
    </form>
  )
}

/** Where the report dialog is: its form, or “Thanks for reporting”. */
export type ReportDialogView = "form" | "sent"

/**
 * “Report this content”: one reason (radio), details, Send report; then “Thanks for reporting”
 * with your picture (`art`). Closed while `view` is null.
 */
export function ReportDialog({
  view,
  onViewChange,
  onReport,
  art,
  appName,
  noun = "answer",
  reasons = REPORT_REASONS,
  defaultReport,
}: {
  view: ReportDialogView | null
  onViewChange: (view: ReportDialogView | null) => void
  onReport: (report: DisclosureReport) => AiResult
  /** The picture over “Thanks for reporting”. */
  art?: ReactNode
  /** Your product's name, for “Tell the Example App team…”. */
  appName?: string
  /** What was reported: “The answer stays labelled as AI-generated.” */
  noun?: string
  reasons?: readonly DisclosureReason[]
  defaultReport?: Partial<DisclosureReport>
}) {
  const id = useId()
  const [reason, setReason] = useState(defaultReport?.reason ?? reasons[0]?.id ?? "")
  const [details, setDetails] = useState(defaultReport?.details ?? "")
  const send = useAiAction()
  const team = teamOf(appName)

  async function sendReport() {
    if (await send.run(() => onReport({ reason, details: details.trim() }))) onViewChange("sent")
  }

  return (
    <Dialog open={view !== null} onOpenChange={(open) => !open && onViewChange(null)}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-md">
        {view === "sent" ? (
          <>
            {art && <div className="flex justify-center">{art}</div>}
            <DialogHeader className="items-center text-center">
              <DialogTitle>Thanks for reporting</DialogTitle>
              <DialogDescription>
                {team.charAt(0).toUpperCase() + team.slice(1)} reviews every report. The {noun}{" "}
                stays labelled as AI-generated.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="sm:justify-center">
              <Button type="button" onClick={() => onViewChange(null)}>
                Done
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Report this content</DialogTitle>
              <DialogDescription>
                Tell {team} what&apos;s wrong with this AI content.
              </DialogDescription>
            </DialogHeader>
            <RadioGroup aria-label="Reason" value={reason} onValueChange={setReason}>
              {reasons.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <RadioGroupItem id={`${id}-${item.id}`} value={item.id} />
                  <Label htmlFor={`${id}-${item.id}`} className="font-normal">
                    {item.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
            <div className="grid gap-2">
              <Label htmlFor={`${id}-details`}>Details</Label>
              <Textarea
                id={`${id}-details`}
                placeholder="What's wrong? (optional)"
                className="min-h-16"
                value={details}
                onChange={(event) => setDetails(event.target.value)}
              />
            </div>
            <ErrorText error={send.error} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onViewChange(null)}>
                Cancel
              </Button>
              <Button type="button" disabled={send.pending} onClick={() => void sendReport()}>
                Send report
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
