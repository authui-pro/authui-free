"use client"

import { useState, type ReactNode } from "react"

import { SquarePenIcon, SearchIcon, SparklesIcon, ClockIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CardAction } from "@/components/ui/card"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

import { isAiError } from "../ai-kit/ai-error"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { ChatStackIsoArt } from "../illustrations/chat-stack-iso-art"
import type { ChatSummary } from "./history"
import { chatTime } from "./history"
import { retentionSentence } from "./history"

// Copyright (c) 2026 AuthUI · conversation-history-empty 1.0.0 · MIT License · https://authui.pro/license

export interface ConversationHistoryEmptyProps {
  /**
   * Starts the first chat on your backend and returns it (or nothing: the block shows an empty
   * "New chat"). Return an `AiError` (or throw) to show why it failed.
   */
  onNewChat: () => AiResult<ChatSummary | void>
  /** Opens a chat: route to it. Also called with the chat just started. */
  onOpenChat?: (chat: ChatSummary) => void
  /** The first chat, once there is one (e.g. after a reload); default none: the empty state. */
  defaultChat?: ChatSummary | null
  /** "Now" for the first chat's time; default the current time. */
  now?: Date
  /** Your assistant's name, for "Ask Assistant". */
  assistantName?: string
  /** How long chats are kept, in days (the retention note). */
  retentionDays?: number
  /** Your customer's workspace, for "(Example Inc. limit, set by Sam Lee)". */
  workspaceName?: string
  /** Who set the limit. */
  retentionSetBy?: string
  /** The heading; default "Chats". */
  title?: ReactNode
  className?: string
}

/**
 * The chat history before the first chat: an isometric stack of chats, "No chats yet" and Ask
 * Assistant
 * , with how long chats are kept
 * . Starting a chat shows it in the list under Today.
 */
export function ConversationHistoryEmpty({
  onNewChat,
  onOpenChat,
  defaultChat = null,
  now: nowProp,
  assistantName = "Assistant",
  retentionDays = 90,
  workspaceName,
  retentionSetBy,
  title = "Chats",
  className,
}: ConversationHistoryEmptyProps) {
  const [chat, setChat] = useState<ChatSummary | null>(defaultChat)
  const [now] = useState(() => nowProp ?? new Date())
  const start = useAiAction()

  async function startChat() {
    let created: ChatSummary | null = null
    const ok = await start.run(async () => {
      const result = await onNewChat()
      if (isAiError(result)) return result
      created = result ?? { id: `new-${String(Date.now())}`, title: "New chat", updatedAt: now }
    })
    const first = created as ChatSummary | null
    if (!ok || !first) return
    setChat(first)
    onOpenChat?.(first)
  }

  return (
    <Card className={cn("w-full max-w-md", className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardAction>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={start.pending || chat !== null}
            onClick={() => void startChat()}
          >
            <SquarePenIcon />
            New chat
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <InputGroup className="h-8">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label="Search chats"
            placeholder="Search chats"
            disabled={chat === null}
          />
        </InputGroup>

        {chat ? (
          <section aria-labelledby="first-chat-today" className="grid gap-0.5">
            <h3
              id="first-chat-today"
              className="text-muted-foreground m-0 px-2 pb-1 text-xs font-medium"
            >
              Today
            </h3>
            <button
              type="button"
              aria-current="page"
              className="bg-accent focus-visible:ring-ring/50 flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm font-medium outline-none focus-visible:ring-2"
              onClick={() => onOpenChat?.(chat)}
            >
              <span className="min-w-0 flex-1 truncate">{chat.title}</span>
              <span className="text-muted-foreground shrink-0 text-xs font-normal tabular-nums">
                {chatTime(chat.updatedAt, now)}
              </span>
            </button>
          </section>
        ) : (
          <div className="grid justify-items-center gap-2 py-4 text-center">
            <ChatStackIsoArt className="mb-2" />
            <h3 className="m-0 text-base font-semibold">No chats yet</h3>
            <p className="text-muted-foreground m-0 max-w-64 text-sm">
              Your conversations with {assistantName} show up here, grouped by day.
            </p>
            <Button
              type="button"
              className="mt-2"
              disabled={start.pending}
              onClick={() => void startChat()}
            >
              <SparklesIcon />
              Ask {assistantName}
            </Button>
          </div>
        )}
        <ErrorText error={start.error} className="text-center" />

        <p className="text-muted-foreground m-0 flex items-start gap-2 rounded-lg border p-3 text-[13px] leading-snug [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
          <ClockIcon />
          {retentionSentence(retentionDays, workspaceName, retentionSetBy)}
        </p>
      </CardContent>
    </Card>
  )
}
