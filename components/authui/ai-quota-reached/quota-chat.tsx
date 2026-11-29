"use client"

import { useEffect, useState, type ReactNode } from "react"

import { Context, ContextContent, ContextTrigger } from "@/components/ai-elements/context"
import { Conversation, ConversationContent } from "@/components/ai-elements/conversation"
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
  PromptInputTools,
} from "@/components/ai-elements/prompt-input"
import { Shimmer } from "@/components/ai-elements/shimmer"
import { CheckIcon, CopyIcon, ThumbsUpIcon, ThumbsDownIcon, ArrowUpIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { AssistantAvatar } from "../ai-kit/assistant-avatar"
import { AssistantMessage } from "../ai-kit/assistant-message"
import type { QuotaMessage } from "./quota"

// Copyright (c) 2026 AuthUI · shared file aa5d9558 · MIT License · https://authui.pro/license

/**
 * A credits ring and its label ("50 / 50 today", "20% of credits") that opens a card on hover
 * or focus: AI Elements `Context`, its hover card holding `children`.
 */
export function CreditsMeter({
  used,
  limit,
  label,
  children,
  defaultOpen,
}: {
  used: number
  limit: number
  label: string
  children: ReactNode
  defaultOpen?: boolean
}) {
  const share = Math.min(1, used / limit)
  const tone =
    share >= 1
      ? "text-red-600 dark:text-red-500"
      : share >= 0.8
        ? "text-amber-600 dark:text-amber-500"
        : "text-primary"
  const radius = 6
  const length = 2 * Math.PI * radius
  return (
    <Context usedTokens={used} maxTokens={limit} defaultOpen={defaultOpen}>
      <ContextTrigger>
        <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 px-2.5 text-xs">
          <svg viewBox="0 0 16 16" className={cn("size-4 -rotate-90", tone)} aria-hidden="true">
            <circle cx="8" cy="8" r={radius} fill="none" strokeWidth="2" className="stroke-muted" />
            <circle
              cx="8"
              cy="8"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={`${String(length * share)} ${String(length)}`}
            />
          </svg>
          <span className="text-muted-foreground font-normal">{label}</span>
        </Button>
      </ContextTrigger>
      <ContextContent align="end" className="w-72 p-4">
        {children}
      </ContextContent>
    </Context>
  )
}

/** Copy (and thumbs, with `onFeedback`) under an answer. */
function AnswerActions({
  text,
  onFeedback,
}: {
  text: string
  onFeedback?: (rating: "good" | "bad") => void
}) {
  const [copied, setCopied] = useState(false)
  const [rating, setRating] = useState<"good" | "bad" | null>(null)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])
  const rate = (next: "good" | "bad") => {
    setRating(next)
    onFeedback?.(next)
  }
  return (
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
      {onFeedback && (
        <>
          <MessageAction
            label="Good response"
            aria-pressed={rating === "good"}
            onClick={() => rate("good")}
          >
            <ThumbsUpIcon />
          </MessageAction>
          <MessageAction
            label="Bad response"
            aria-pressed={rating === "bad"}
            onClick={() => rate("bad")}
          >
            <ThumbsDownIcon />
          </MessageAction>
        </>
      )}
    </MessageActions>
  )
}

/**
 * The assistant's chat panel: a header (avatar, name, a badge, a meter), the conversation (AI
 * Elements `Conversation` + `Message`), and `footer` in place of or as the prompt input.
 */
export function QuotaChat({
  assistantName,
  badge,
  meter,
  messages,
  pending,
  onFeedback,
  footer,
  avatar,
  className,
}: {
  assistantName: string
  badge?: string
  meter?: ReactNode
  messages: readonly QuotaMessage[]
  /** A message was sent: "Thinking…" under it. */
  pending?: boolean
  onFeedback?: (message: QuotaMessage, rating: "good" | "bad") => void
  footer: ReactNode
  avatar?: ReactNode
  className?: string
}) {
  const lastAnswer = [...messages].reverse().find((message) => message.from === "assistant")
  return (
    <section
      aria-label={assistantName}
      className={cn(
        "bg-card text-card-foreground flex w-full flex-col overflow-hidden rounded-xl border",
        className,
      )}
    >
      <header className="flex min-h-14 items-center gap-2.5 border-b px-4 py-2.5">
        <AssistantAvatar>{avatar}</AssistantAvatar>
        <h2 className="m-0 text-sm font-semibold">{assistantName}</h2>
        {badge && (
          <span className="rounded-md border px-1.5 py-0.5 text-xs font-medium">{badge}</span>
        )}
        {meter && <div className="ml-auto">{meter}</div>}
      </header>
      <Conversation className="flex-none">
        <ConversationContent className="gap-5 p-4">
          {messages.map((message) =>
            message.from === "user" ? (
              <Message key={message.id} from="user">
                <MessageContent>{message.content ?? message.text}</MessageContent>
              </Message>
            ) : (
              <AssistantMessage
                key={message.id}
                avatar={avatar}
                footer={
                  message === lastAnswer && !pending ? (
                    <AnswerActions
                      text={message.text}
                      onFeedback={onFeedback && ((rating) => onFeedback(message, rating))}
                    />
                  ) : undefined
                }
              >
                {message.content ?? <p className="m-0">{message.text}</p>}
              </AssistantMessage>
            ),
          )}
          {pending && (
            <AssistantMessage avatar={avatar}>
              <Shimmer>Thinking…</Shimmer>
            </AssistantMessage>
          )}
        </ConversationContent>
      </Conversation>
      <div className="grid gap-2 px-3 pb-3">{footer}</div>
    </section>
  )
}

/**
 * The prompt input (AI Elements `PromptInput`): the text is controlled; `paused` shows it
 * read-only with "Sending paused".
 */
export function QuotaComposer({
  value,
  onValueChange,
  onSubmit,
  pending,
  paused,
  placeholder,
  footnote,
}: {
  value: string
  onValueChange: (value: string) => void
  onSubmit: (text: string) => void
  pending?: boolean
  paused?: boolean
  placeholder: string
  /** A line under the input ("Assistant can make mistakes…"). */
  footnote?: string
}) {
  return (
    <>
      <PromptInput
        onSubmit={(message) => {
          if (!paused && !pending && message.text.trim()) onSubmit(message.text.trim())
        }}
      >
        <PromptInputBody>
          <PromptInputTextarea
            value={value}
            onChange={(event) => onValueChange(event.currentTarget.value)}
            placeholder={placeholder}
            readOnly={paused}
            className={cn(paused && "text-muted-foreground")}
          />
        </PromptInputBody>
        <PromptInputFooter>
          <PromptInputTools />
          <div className="flex items-center gap-2">
            {paused && <span className="text-muted-foreground text-xs">Sending paused</span>}
            <PromptInputSubmit
              className="rounded-full"
              aria-label="Send"
              status={pending ? "submitted" : undefined}
              disabled={paused || pending || !value.trim()}
            >
              {pending ? undefined : (
                <ArrowUpIcon />
              )}
            </PromptInputSubmit>
          </div>
        </PromptInputFooter>
      </PromptInput>
      {footnote && <p className="text-muted-foreground m-0 text-center text-xs">{footnote}</p>}
    </>
  )
}
