"use client"

import { useState, type ReactNode } from "react"

import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuItem,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputBody,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input"
import { Suggestion } from "@/components/ai-elements/suggestion"
import { ArrowLeftIcon, SlidersHorizontalIcon, XIcon, BookOpenIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { AssistantAvatar } from "../ai-kit/assistant-avatar"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { ChatSparkGlassArt } from "../illustrations/chat-spark-glass-art"
import type { Capability } from "./onboarding"
import { CHAT_SUGGESTIONS, type PromptSuggestion } from "./onboarding"
import { disclaimerFor } from "./onboarding"
import { greetingFor, type AnswerRating, type AskMessage } from "./onboarding"
import { OnboardingChat } from "./onboarding-chat"
import { AiSettingsPopover, CapabilityRows } from "./onboarding-parts"

// Copyright (c) 2026 AuthUI · ai-onboarding 1.0.0 · MIT License · https://authui.pro/license
/** What the panel says Assistant does. */
export const CHAT_CAPABILITIES: readonly Capability[] = [
  {
    icon: "docs",
    title: "Answers from your docs",
    description: "Cites the handbook, FAQ and help center",
  },
  { icon: "write", title: "Drafts emails and reports", description: "In your tone, ready to edit" },
  { icon: "files", title: "Analyzes files", description: "CSV and PDF up to 20 MB" },
]

export interface AssistantWelcomeProps {
  /** Sends a question (a suggestion or the prompt). Return an `AiError` (or throw) to stay. */
  onAsk: (message: AskMessage) => AiResult
  /** The question the panel shows a chat for (controlled); `null` = the welcome. */
  asked?: string | null
  defaultAsked?: string | null
  onAskedChange?: (prompt: string | null) => void
  /** The answer to `asked` as you render it (e.g. `<MessageResponse>{text}</MessageResponse>`). */
  reply?: ReactNode
  /** The answer as text (Copy). */
  replyText?: string
  /** Saves a rating of the answer. Without it, no thumbs. */
  onFeedback?: (rating: AnswerRating | null) => AiResult
  /** Closes the panel (×). Without it, no ×. */
  onClose?: () => void
  /** The person's first name, for “Good morning, Jordan”. */
  userName?: string
  /** "Now", for the greeting (UTC); default the current time. */
  now?: Date
  capabilities?: readonly Capability[]
  suggestions?: readonly PromptSuggestion[]
  /** Opens your knowledge picker (“From knowledge” in the + menu). Without it, no item. */
  onBrowseKnowledge?: () => void
  /** Largest file to attach, in bytes (default 20 MB). */
  maxFileSize?: number
  /** Whether example prompts show (the settings switch starts here). */
  defaultShowSuggestions?: boolean
  /** Saves “Show suggestions”. Without it, the popover has no switch. */
  onShowSuggestionsChange?: (show: boolean) => AiResult
  /** An admin's setting to state, e.g. “Training is off · set by Sam Lee”. */
  trainingNote?: string
  /** Where “All AI settings” goes. */
  settingsHref?: string
  /** Opens the settings popover at first (previews). */
  defaultSettingsOpen?: boolean
  /** Your assistant's name (default “Assistant”). */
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
 * The assistant panel's first open: a glass chat picture and a greeting
 * , a sentence on what to ask
 * , three things it does
 * , example prompts
 * , a prompt input with attachments (AI Elements `PromptInput`)
 * and “can make mistakes”
 * . Asking shows the first exchange with a follow-up field; ← goes back.
 */
export function AssistantWelcome({
  onAsk,
  asked: askedProp,
  defaultAsked = null,
  onAskedChange,
  reply,
  replyText,
  onFeedback,
  onClose,
  userName,
  now = new Date(),
  capabilities = CHAT_CAPABILITIES,
  suggestions = CHAT_SUGGESTIONS,
  onBrowseKnowledge,
  maxFileSize = 20 * 1024 * 1024,
  defaultShowSuggestions = true,
  onShowSuggestionsChange,
  trainingNote,
  settingsHref,
  defaultSettingsOpen = false,
  assistantName = "Assistant",
  avatar,
  className,
}: AssistantWelcomeProps) {
  const [asked, setAsked] = useControllable(askedProp, defaultAsked, onAskedChange)
  const [showSuggestions, setShowSuggestions] = useState(defaultShowSuggestions)
  const [text, setText] = useState("")
  const [fileError, setFileError] = useState<string | null>(null)
  const send = useAiAction()

  async function ask(message: AskMessage) {
    if (await send.run(() => onAsk(message))) {
      setText("")
      setAsked(message.text)
    }
  }

  return (
    <section
      aria-label={assistantName}
      className={cn(
        "bg-card text-card-foreground w-full max-w-[420px] rounded-xl border",
        className,
      )}
    >
      <header className="flex items-center gap-2 border-b px-4 py-3">
        <AssistantAvatar>{avatar}</AssistantAvatar>
        <h2 className="m-0 flex-1 text-sm font-medium">{assistantName}</h2>
        {asked !== null ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Back"
            onClick={() => setAsked(null)}
          >
            <ArrowLeftIcon />
          </Button>
        ) : (
          <>
            <AiSettingsPopover
              defaultOpen={defaultSettingsOpen}
              showSuggestions={showSuggestions}
              onShowSuggestionsChange={
                onShowSuggestionsChange &&
                (async (show) => {
                  const result = await onShowSuggestionsChange(show)
                  if (result === undefined) setShowSuggestions(show)
                  return result
                })
              }
              trainingNote={trainingNote}
              settingsHref={settingsHref}
            >
              <Button type="button" variant="ghost" size="icon-sm" aria-label="AI settings">
                <SlidersHorizontalIcon />
              </Button>
            </AiSettingsPopover>
            {onClose && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Close"
                onClick={onClose}
              >
                <XIcon />
              </Button>
            )}
          </>
        )}
      </header>

      <div className="grid gap-4 p-4">
        {asked !== null ? (
          <OnboardingChat
            prompt={asked}
            reply={reply}
            replyText={replyText}
            onAsk={(message) => ask(message)}
            onFeedback={onFeedback}
            assistantName={assistantName}
            avatar={avatar}
            showDisclaimer
          />
        ) : (
          <>
            <div className="grid justify-items-center gap-1.5 pt-2 text-center">
              <ChatSparkGlassArt className="mb-3" />
              <h3 className="m-0 text-lg font-medium">{greetingFor(now, userName)}</h3>
              <p className="text-muted-foreground m-0 text-sm">
                Ask about your workspace, draft text or analyze a file.
              </p>
            </div>
            <CapabilityRows items={capabilities} />
            {showSuggestions && (
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <Suggestion
                    key={suggestion.label}
                    suggestion={suggestion.prompt}
                    disabled={send.pending}
                    onClick={(prompt) => void ask({ text: prompt, files: [] })}
                  >
                    {suggestion.label}
                  </Suggestion>
                ))}
              </div>
            )}
            <ErrorText error={send.error} />
            <div className="grid gap-2">
              <PromptInput
                multiple
                maxFileSize={maxFileSize}
                onError={(error) => setFileError(error.message)}
                onSubmit={(message) => ask(message)}
              >
                <PromptInputHeader>
                  <PromptInputAttachments>
                    {(file) => <PromptInputAttachment data={file} />}
                  </PromptInputAttachments>
                </PromptInputHeader>
                <PromptInputBody>
                  <PromptInputTextarea
                    aria-label={`Ask ${assistantName}`}
                    placeholder={`Ask ${assistantName}…`}
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                  />
                </PromptInputBody>
                <PromptInputFooter>
                  <PromptInputTools>
                    <PromptInputActionMenu>
                      <PromptInputActionMenuTrigger
                        aria-label="Attach"
                        className="rounded-full border"
                      />
                      <PromptInputActionMenuContent>
                        <PromptInputActionAddAttachments
                          label={`Upload file · up to ${String(Math.round(maxFileSize / 1024 / 1024))} MB`}
                        />
                        {onBrowseKnowledge && (
                          <PromptInputActionMenuItem onSelect={onBrowseKnowledge}>
                            <BookOpenIcon />
                            From knowledge
                          </PromptInputActionMenuItem>
                        )}
                      </PromptInputActionMenuContent>
                    </PromptInputActionMenu>
                  </PromptInputTools>
                  <PromptInputSubmit
                    className="rounded-full"
                    disabled={text.trim() === "" || send.pending}
                    status={send.pending ? "submitted" : undefined}
                  />
                </PromptInputFooter>
              </PromptInput>
              <ErrorText error={fileError} />
            </div>
            <p className="text-muted-foreground m-0 text-center text-xs">
              {disclaimerFor(assistantName)}
            </p>
          </>
        )}
      </div>
    </section>
  )
}
