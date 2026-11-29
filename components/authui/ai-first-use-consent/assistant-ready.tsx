"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSelect,
  PromptInputSelectContent,
  PromptInputSelectItem,
  PromptInputSelectTrigger,
  PromptInputSelectValue,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input"
import { Suggestion } from "@/components/ai-elements/suggestion"
import { XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SelectGroup, SelectLabel, SelectSeparator } from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { AssistantAvatar } from "../ai-kit/assistant-avatar"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { ASSISTANT_MODELS, type AssistantModel } from "./consent"

// Copyright (c) 2026 AuthUI · shared file 93f9ed8d · MIT License · https://authui.pro/license

/** What the person sends from the empty chat: text, attached files and the model picked. */
export type AssistantRequest = PromptInputMessage & { model: string }

/** Adds files to the prompt input once (an attachment the composer starts with). */
function StartingFiles({ files }: { files: readonly File[] }) {
  const attachments = usePromptInputAttachments()
  const added = useRef(false)
  useEffect(() => {
    if (added.current || files.length === 0) return
    added.current = true
    attachments.add([...files])
  }, [attachments, files])
  return null
}

export interface AssistantComposerProps {
  /** Locked until the person accepts: nothing can be typed or sent. */
  disabled?: boolean
  placeholder?: string
  models?: readonly AssistantModel[]
  model: string
  onModelChange: (model: string) => void
  /** Sends the message; resolves true when it worked (the input clears). */
  onSend?: (message: PromptInputMessage) => Promise<boolean>
  pending?: boolean
  /** Text and files the input starts with. */
  defaultText?: string
  defaultFiles?: readonly File[]
}

/**
 * The prompt input of the assistant's empty chat (AI Elements `PromptInput`): attach files from
 * the + menu, pick a model (credits per message; a locked one says which plan has it), send.
 */
export function AssistantComposer({
  disabled = false,
  placeholder,
  models = ASSISTANT_MODELS,
  model,
  onModelChange,
  onSend,
  pending = false,
  defaultText = "",
  defaultFiles = [],
}: AssistantComposerProps) {
  const [text, setText] = useState(defaultText)
  const current = models.find((item) => item.id === model)
  // A model the plan lacks is named, not offered: a disabled option would dim the whole input.
  const locked = models.filter((item) => item.plan)

  return (
    <PromptInput
      multiple
      onSubmit={async (message) => {
        // Throwing keeps the attachments (nothing sent).
        if (disabled || !onSend || !message.text.trim()) throw new Error("not sent")
        if (await onSend(message)) setText("")
        else throw new Error("not sent")
      }}
    >
      <StartingFiles files={defaultFiles} />
      <PromptInputAttachments>
        {(attachment) => <PromptInputAttachment data={attachment} />}
      </PromptInputAttachments>
      <PromptInputBody>
        <PromptInputTextarea
          disabled={disabled}
          placeholder={placeholder}
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
        />
      </PromptInputBody>
      <PromptInputFooter>
        <PromptInputTools>
          <PromptInputActionMenu>
            <PromptInputActionMenuTrigger aria-label="Attach" disabled={disabled} />
            <PromptInputActionMenuContent>
              <PromptInputActionAddAttachments label="Upload file" />
            </PromptInputActionMenuContent>
          </PromptInputActionMenu>
        </PromptInputTools>
        <div className="flex items-center gap-1">
          <PromptInputSelect value={model} onValueChange={onModelChange}>
            <PromptInputSelectTrigger size="sm" aria-label="Model">
              <PromptInputSelectValue>{current?.name}</PromptInputSelectValue>
            </PromptInputSelectTrigger>
            <PromptInputSelectContent align="end">
              <SelectGroup>
                <SelectLabel>Model</SelectLabel>
                {models
                  .filter((item) => !item.plan)
                  .map((item) => (
                    <PromptInputSelectItem key={item.id} value={item.id}>
                      {item.name}
                      <span className="text-muted-foreground ml-auto pl-3 text-xs">
                        {`${String(item.credits)} ${item.credits === 1 ? "credit" : "credits"} per message`}
                      </span>
                    </PromptInputSelectItem>
                  ))}
              </SelectGroup>
              {locked.length > 0 && (
                <>
                  <SelectSeparator />
                  <SelectGroup>
                    {locked.map((item) => (
                      <SelectLabel key={item.id}>
                        {item.name} needs the {item.plan} plan
                      </SelectLabel>
                    ))}
                  </SelectGroup>
                </>
              )}
            </PromptInputSelectContent>
          </PromptInputSelect>
          <PromptInputSubmit
            className="rounded-full aria-disabled:pointer-events-none aria-disabled:opacity-50"
            disabled={disabled || pending}
            aria-disabled={!text.trim() || undefined}
            status={pending ? "submitted" : undefined}
          />
        </div>
      </PromptInputFooter>
    </PromptInput>
  )
}

export interface AssistantReadyProps {
  /** Your assistant's name. */
  assistantName?: string
  /** The picture over "You're all set". */
  picture?: ReactNode
  /** Prompts to start with; a click sends it. */
  suggestions?: readonly string[]
  models?: readonly AssistantModel[]
  defaultModel?: string
  onModelChange?: (model: string) => void
  /** Sends the first message: open your chat with it. Return an `AiError` (or throw) to stay. */
  onSend: (request: AssistantRequest) => AiResult
  /** Text and files the prompt input starts with. */
  defaultText?: string
  defaultFiles?: readonly File[]
  /** The notice under the input ("Assistant can make mistakes…"); none when left out. */
  hint?: ReactNode
  /** Closes the panel (the × shows only when given). */
  onClose?: () => void
  /** Your assistant's logo instead of the sparkle. */
  avatar?: ReactNode
  className?: string
}

/**
 * The assistant's empty chat after consent: header with ×, a picture, "You're all set",
 * suggestions and the prompt input (AI Elements `PromptInput`, `Suggestion`). Sending hands the
 * first message to `onSend`, where your chat takes over.
 */
export function AssistantReady({
  assistantName = "Assistant",
  picture,
  suggestions = [],
  models = ASSISTANT_MODELS,
  defaultModel,
  onModelChange,
  onSend,
  defaultText,
  defaultFiles,
  hint,
  onClose,
  avatar,
  className,
}: AssistantReadyProps) {
  const send = useAiAction()
  const [model, setModel] = useState(defaultModel ?? models.find((item) => !item.plan)?.id ?? "")

  function pick(next: string) {
    setModel(next)
    onModelChange?.(next)
  }

  const submit = (message: PromptInputMessage) => send.run(() => onSend({ ...message, model }))

  return (
    <section
      aria-label={assistantName}
      className={cn("bg-card grid w-full overflow-hidden rounded-xl border", className)}
    >
      <PanelHeader assistantName={assistantName} avatar={avatar} onClose={onClose} />
      <div className="grid justify-items-center gap-1 px-4 pt-6 pb-3 text-center">
        {picture}
        <h3 className="m-0 mt-2 text-base font-semibold">You&apos;re all set</h3>
        <p className="text-muted-foreground m-0 text-sm">
          Ask {assistantName} about your projects, docs and data.
        </p>
        {suggestions.length > 0 && (
          <div className="mt-2 flex flex-col items-center gap-2">
            {suggestions.map((suggestion) => (
              <Suggestion
                key={suggestion}
                suggestion={suggestion}
                disabled={send.pending}
                onClick={(text) => void submit({ text, files: [] })}
              />
            ))}
          </div>
        )}
      </div>
      <div className="grid gap-2 px-4 pb-4">
        <AssistantComposer
          placeholder={`Ask ${assistantName}…`}
          models={models}
          model={model}
          onModelChange={pick}
          onSend={submit}
          pending={send.pending}
          defaultText={defaultText}
          defaultFiles={defaultFiles}
        />
        <ErrorText error={send.error} />
        {hint && <p className="text-muted-foreground m-0 text-center text-xs">{hint}</p>}
      </div>
    </section>
  )
}

/** The chat panel's header: the assistant's avatar and name, × when `onClose` is given. */
export function PanelHeader({
  assistantName,
  avatar,
  onClose,
}: {
  assistantName: string
  avatar?: ReactNode
  onClose?: () => void
}) {
  return (
    <div className="flex items-center gap-3 border-b px-4 py-2.5">
      <AssistantAvatar>{avatar}</AssistantAvatar>
      <p className="m-0 flex-1 text-sm font-medium">{assistantName}</p>
      {onClose && (
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Close" onClick={onClose}>
          <XIcon />
        </Button>
      )}
    </div>
  )
}
