"use client"

import { useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { AssistantReadyInkArt } from "../illustrations/assistant-ready-ink-art"
import { SparkBubbleShieldInkArt } from "../illustrations/spark-bubble-shield-ink-art"
import { AssistantReady, type AssistantRequest } from "./assistant-ready"
import {
  ASSISTANT_MODELS,
  appOf,
  type AssistantModel,
  type ConsentCopy,
  type ConsentView,
} from "./consent"
import { accuracyNote } from "./consent"
import { dataUses } from "./consent"
import { AccuracyNote } from "./consent-parts"
import { CapabilityIcon } from "./consent-parts"
import { DataUseList } from "./consent-parts"
import { PrivacyLink, TermsLink } from "./consent-parts"

// Copyright (c) 2026 AuthUI · ai-first-use-consent 1.0.0 · MIT License · https://authui.pro/license

export type { AssistantRequest } from "./assistant-ready"

export interface AiFirstUseConsentProps extends ConsentCopy {
  /** Whether the dialog is open (controlled); leave out to let the block keep it. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Consent or the empty chat (controlled); leave out to let the block keep it. */
  view?: ConsentView
  defaultView?: ConsentView
  onViewChange?: (view: ConsentView) => void
  /** Records the consent on your backend. Return an `AiError` (or throw) to stay on it. */
  onAccept: () => AiResult
  /** "Not now": the dialog closes; ask again later. */
  onDismiss?: () => void
  /** Sends the first message from the empty chat: open your chat with it. */
  onSend: (request: AssistantRequest) => AiResult
  /** Prompts to start with in the empty chat. */
  suggestions?: readonly string[]
  models?: readonly AssistantModel[]
  defaultModel?: string
  /** Text and files the empty chat's prompt input starts with. */
  defaultText?: string
  defaultFiles?: readonly File[]
  /** Your full AI terms and privacy policy. */
  termsUrl?: string
  privacyUrl?: string
  /** Your assistant's logo instead of the sparkle. */
  avatar?: ReactNode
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
 * A dialog the first time the assistant opens, with an ink picture
 * : what it can do
 * , the data it uses
 * , an accuracy notice
 * . Start chatting records the consent and turns the dialog into the empty chat (AI Elements
 * `PromptInput` with a model picker and attachments, suggestions); the first message goes to
 * `onSend`. Built on shadcn/ui `Dialog`.
 */
export function AiFirstUseConsent({
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  view: viewProp,
  defaultView = "consent",
  onViewChange,
  onAccept,
  onDismiss,
  onSend,
  suggestions = ["Summarize Q3 churn reasons", "Draft an onboarding email"],
  models = ASSISTANT_MODELS,
  defaultModel,
  defaultText,
  defaultFiles,
  termsUrl,
  privacyUrl,
  avatar,
  ...copy
}: AiFirstUseConsentProps) {
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const accept = useAiAction()
  const assistant = copy.assistantName ?? "Assistant"

  async function start() {
    if (await accept.run(onAccept)) setView("ready")
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {view === "ready" ? (
        <DialogContent
          showCloseButton={false}
          className="gap-0 overflow-hidden p-0 sm:max-w-[26.25rem]"
        >
          <DialogTitle className="sr-only">{assistant}</DialogTitle>
          <DialogDescription className="sr-only">
            Ask {assistant} about your projects, docs and data.
          </DialogDescription>
          <AssistantReady
            className="rounded-none border-0"
            assistantName={assistant}
            picture={<AssistantReadyInkArt />}
            suggestions={suggestions}
            models={models}
            defaultModel={defaultModel}
            onSend={onSend}
            defaultText={defaultText}
            defaultFiles={defaultFiles}
            hint={accuracyNote(copy)}
            onClose={() => setOpen(false)}
            avatar={avatar}
          />
        </DialogContent>
      ) : (
        <DialogContent className="max-h-[calc(100svh-2rem)] gap-4 overflow-y-auto sm:max-w-[30rem]">
          <SparkBubbleShieldInkArt className="justify-self-start [&_svg]:h-32 [&_svg]:w-auto" />
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">Meet {assistant}</DialogTitle>
            <DialogDescription>
              An AI helper built into {appOf(copy)}. Here&apos;s what to know before you start.
            </DialogDescription>
          </DialogHeader>
          <section className="grid gap-3">
            <h3 className="text-muted-foreground m-0 text-[13px] font-medium">What it can do</h3>
            <ul className="m-0 grid list-none gap-3 p-0">
              <li className="flex items-start gap-3">
                <CapabilityIcon kind="ask" />
                <div className="grid gap-0.5">
                  <span className="text-sm font-medium">Answers questions</span>
                  <span className="text-muted-foreground text-[13px]">
                    About your projects, docs and data in {appOf(copy)}.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CapabilityIcon kind="draft" />
                <div className="grid gap-0.5">
                  <span className="text-sm font-medium">Drafts for you</span>
                  <span className="text-muted-foreground text-[13px]">
                    Emails, reports and summaries you can edit.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CapabilityIcon kind="approve" />
                <div className="grid gap-0.5">
                  <span className="text-sm font-medium">Acts with approval</span>
                  <span className="text-muted-foreground text-[13px]">
                    Asks before it sends, changes or deletes anything, unless you choose Always
                    allow for that tool.
                  </span>
                </div>
              </li>
            </ul>
          </section>
          <section className="grid gap-3">
            <h3 className="text-muted-foreground m-0 text-[13px] font-medium">What it uses</h3>
            <DataUseList uses={dataUses(copy)} />
          </section>
          <AccuracyNote>{accuracyNote(copy)}</AccuracyNote>
          <ErrorText error={accept.error} />
          <DialogFooter className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-muted-foreground flex gap-4 text-[13px]">
              <TermsLink copy={copy} url={termsUrl} />
              <PrivacyLink copy={copy} url={privacyUrl}>
                Privacy
              </PrivacyLink>
            </span>
            <div className="ml-auto flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setOpen(false)
                  onDismiss?.()
                }}
              >
                Not now
              </Button>
              <Button
                type="button"
                disabled={accept.pending}
                onClick={() => void start()}
              >
                Start chatting
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  )
}
