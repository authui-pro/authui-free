"use client"

import { useEffect, useState, type ReactNode } from "react"

import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
} from "@/components/ai-elements/message"
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input"
import { Shimmer } from "@/components/ai-elements/shimmer"
import { CheckIcon, CopyIcon, ThumbsUpIcon, ThumbsDownIcon } from "lucide-react"
import { AssistantMessage } from "../ai-kit/assistant-message"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { disclaimerFor, type AnswerRating, type AskMessage } from "./onboarding"

// Copyright (c) 2026 AuthUI · shared file 5fbd033e · MIT License · https://authui.pro/license

export interface OnboardingChatProps {
  /** What was asked. */
  prompt: string
  /** The answer as you render it (e.g. `<MessageResponse>{text}</MessageResponse>`); until then “Thinking…”. */
  reply?: ReactNode
  /** The answer as text: what Copy copies. Without it, no Copy. */
  replyText?: string
  /** Sends a follow-up. Return an `AiError` (or throw) to keep it in the field. */
  onAsk: (message: AskMessage) => AiResult
  /** Saves a rating of the answer (`null` takes it back). Without it, no thumbs. */
  onFeedback?: (rating: AnswerRating | null) => AiResult
  assistantName?: string
  /** “Assistant can make mistakes…” under the field. */
  showDisclaimer?: boolean
  /** Your assistant's logo instead of the sparkle. */
  avatar?: ReactNode
}

/**
 * The first exchange after a suggestion or a question: the question, the answer (AI Elements
 * `Message`) with Copy and thumbs, and a follow-up field (`PromptInput`).
 */
export function OnboardingChat({
  prompt,
  reply,
  replyText,
  onAsk,
  onFeedback,
  assistantName = "Assistant",
  showDisclaimer = true,
  avatar,
}: OnboardingChatProps) {
  const [text, setText] = useState("")
  const [copied, setCopied] = useState(false)
  const [rating, setRating] = useState<AnswerRating | null>(null)
  const ask = useAiAction()
  const rate = useAiAction()

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function setRated(next: AnswerRating | null) {
    if (onFeedback && (await rate.run(() => onFeedback(next)))) setRating(next)
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-4">
        <Message from="user">
          <MessageContent>{prompt}</MessageContent>
        </Message>
        <AssistantMessage
          avatar={avatar}
          footer={
            reply !== undefined && (replyText !== undefined || onFeedback) ? (
              <>
                <MessageActions className="-ml-1.5">
                  {replyText !== undefined && (
                    <MessageAction
                      label={copied ? "Copied" : "Copy"}
                      onClick={() => {
                        void navigator.clipboard.writeText(replyText).then(() => setCopied(true))
                      }}
                    >
                      {copied ? (
                        <CheckIcon />
                      ) : (
                        <CopyIcon />
                      )}
                    </MessageAction>
                  )}
                  {onFeedback && (
                    <>
                      <MessageAction
                        label="Good response"
                        aria-pressed={rating === "good"}
                        disabled={rate.pending}
                        onClick={() => void setRated(rating === "good" ? null : "good")}
                      >
                        <ThumbsUpIcon />
                      </MessageAction>
                      <MessageAction
                        label="Bad response"
                        aria-pressed={rating === "bad"}
                        disabled={rate.pending}
                        onClick={() => void setRated(rating === "bad" ? null : "bad")}
                      >
                        <ThumbsDownIcon />
                      </MessageAction>
                    </>
                  )}
                </MessageActions>
                <ErrorText error={rate.error} />
              </>
            ) : undefined
          }
        >
          {reply ?? <Shimmer>Thinking…</Shimmer>}
        </AssistantMessage>
      </div>
      <div className="grid gap-2">
        <PromptInput
          onSubmit={async (message) => {
            if (await ask.run(() => onAsk(message))) setText("")
          }}
        >
          <PromptInputBody>
            <PromptInputTextarea
              aria-label="Ask a follow-up"
              placeholder="Ask a follow-up…"
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </PromptInputBody>
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit
              className="rounded-full"
              disabled={text.trim() === "" || ask.pending}
              status={ask.pending ? "submitted" : undefined}
            />
          </PromptInputFooter>
        </PromptInput>
        <ErrorText error={ask.error} />
        {showDisclaimer && (
          <p className="text-muted-foreground m-0 text-center text-xs">
            {disclaimerFor(assistantName)}
          </p>
        )}
      </div>
    </div>
  )
}
